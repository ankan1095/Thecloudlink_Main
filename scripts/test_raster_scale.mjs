import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/raster_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

// Compute Laplacian variance (standard sharpness / high-frequency metric)
function computeSharpnessMetric(rawRgbaBuffer, width, height) {
  let variance = 0;
  let mean = 0;
  const laplacians = [];

  // Convert to grayscale & compute simple 3x3 Laplacian operator: [0, 1, 0; 1, -4, 1; 0, 1, 0]
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      const topIdx = ((y - 1) * width + x) * 4;
      const botIdx = ((y + 1) * width + x) * 4;
      const leftIdx = (y * width + (x - 1)) * 4;
      const rightIdx = (y * width + (x + 1)) * 4;

      const lum = 0.299 * rawRgbaBuffer[idx] + 0.587 * rawRgbaBuffer[idx + 1] + 0.114 * rawRgbaBuffer[idx + 2];
      const lumT = 0.299 * rawRgbaBuffer[topIdx] + 0.587 * rawRgbaBuffer[topIdx + 1] + 0.114 * rawRgbaBuffer[topIdx + 2];
      const lumB = 0.299 * rawRgbaBuffer[botIdx] + 0.587 * rawRgbaBuffer[botIdx + 1] + 0.114 * rawRgbaBuffer[botIdx + 2];
      const lumL = 0.299 * rawRgbaBuffer[leftIdx] + 0.587 * rawRgbaBuffer[leftIdx + 1] + 0.114 * rawRgbaBuffer[leftIdx + 2];
      const lumR = 0.299 * rawRgbaBuffer[rightIdx] + 0.587 * rawRgbaBuffer[rightIdx + 1] + 0.114 * rawRgbaBuffer[rightIdx + 2];

      const lap = lumT + lumB + lumL + lumR - 4 * lum;
      laplacians.push(lap);
      mean += lap;
    }
  }

  mean /= laplacians.length;
  for (let i = 0; i < laplacians.length; i++) {
    const diff = laplacians[i] - mean;
    variance += diff * diff;
  }
  return variance / laplacians.length;
}

async function run() {
  const { PNG } = await import('pngjs');

  const server = await createServer({ server: { port: 5201, hmr: false } });
  await server.listen();
  console.log('Raster test server running on port 5201');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const report = {};

  try {
    // Test Configurations at settled mid-zoom (progress = 0.35, scale ≈ 1.8)
    const testCases = [
      { id: 'with_willchange_wrapper', name: 'With will-change on wrapper (Default)', willChange: true, onImg: false },
      { id: 'without_willchange_wrapper', name: 'Without will-change on wrapper (will-change: auto)', willChange: false, onImg: false },
      { id: 'transform_on_img_directly', name: 'Transform on <img> directly (no will-change)', willChange: false, onImg: true }
    ];

    for (const tc of testCases) {
      console.log(`Testing raster case: ${tc.name}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
      await page.goto('http://localhost:5201/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const finBounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        const pinTravel = fin.offsetHeight - window.innerHeight;
        return { absTop, pinTravel };
      });

      // Scroll to mid-zoom (progress = 0.35)
      const midY = Math.round(finBounds.absTop + 0.35 * finBounds.pinTravel);
      await page.evaluate(y => window.scrollTo(0, y), midY);
      await new Promise(r => setTimeout(r, 1600));

      // Apply case condition
      await page.evaluate((config) => {
        const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
        const img = document.querySelector('.ovs-fin-stage img');
        if (!config.willChange) {
          zoom.style.willChange = 'auto';
          img.style.willChange = 'auto';
        }
        if (config.onImg) {
          const tr = window.getComputedStyle(zoom).transform;
          const tro = window.getComputedStyle(zoom).transformOrigin;
          zoom.style.transform = 'none';
          img.style.transform = tr;
          img.style.transformOrigin = tro;
        }
      }, tc);
      await new Promise(r => setTimeout(r, 400));

      const cropW = 200;
      const cropH = 200;
      const cropX = Math.round((390 - cropW) / 2);
      const cropY = Math.round((844 - cropH) / 2);

      const shotName = `raster_test_${tc.id}.png`;
      const p = path.join(QA_DIR, shotName);
      await page.screenshot({
        path: p,
        clip: { x: cropX, y: cropY, width: cropW, height: cropH }
      });
      saveArt(p, shotName);

      // Decode PNG to raw RGBA & compute sharpness metric
      const fileBuf = fs.readFileSync(p);
      const png = PNG.sync.read(fileBuf);
      const sharpness = computeSharpnessMetric(png.data, png.width, png.height);

      report[tc.id] = {
        name: tc.name,
        width: png.width,
        height: png.height,
        laplacianVariance: Math.round(sharpness * 100) / 100,
        screenshot: shotName
      };

      await page.close();
    }

    fs.writeFileSync(path.join(QA_DIR, 'raster_scale_results.json'), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'raster_scale_results.json'), JSON.stringify(report, null, 2));
    console.log('Raster scale comparison completed!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);

