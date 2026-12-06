import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/mad_motion_evidence';

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

function computePixelMAD(pngA, pngB) {
  let totalDiff = 0;
  const numPixels = pngA.width * pngA.height;

  for (let i = 0; i < pngA.data.length; i += 4) {
    const dr = Math.abs(pngA.data[i] - pngB.data[i]);
    const dg = Math.abs(pngA.data[i + 1] - pngB.data[i + 1]);
    const db = Math.abs(pngA.data[i + 2] - pngB.data[i + 2]);
    totalDiff += (dr + dg + db) / 3.0;
  }

  return totalDiff / numPixels;
}

async function run() {
  const { PNG } = await import('pngjs');
  const server = await createServer({ server: { port: 5207, hmr: false } });
  await server.listen();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const report = { viewports: {} };

  try {
    const viewports = [
      { name: 'mobile_390x844', w: 390, h: 844, dpr: 2, isMobile: true },
      { name: 'desktop_1440x900', w: 1440, h: 900, dpr: 1, isMobile: false }
    ];

    const progressValues = [0.1, 0.5, 0.9];

    for (const vp of viewports) {
      console.log(`\nMeasuring Real Pixel MAD for ${vp.name}...`);
      const page = await browser.newPage();
      await page.setViewport({
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        isMobile: vp.isMobile,
        hasTouch: vp.isMobile
      });

      await page.goto('http://localhost:5207/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 800));

      // Scroll to Finale section to trigger refresh
      await page.evaluate(() => {
        document.querySelector('.ovs-fin').scrollIntoView();
      });
      await new Promise(r => setTimeout(r, 500));

      const bounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        const totalHeight = fin.offsetHeight;
        const vh = window.innerHeight;
        const pinTravel = totalHeight - vh;
        return { absTop, pinTravel };
      });

      console.log(`Bounds for ${vp.name}: absTop=${bounds.absTop}, pinTravel=${bounds.pinTravel}`);

      const capturedPngs = {};
      const cropW = Math.round(vp.w * 0.7);
      const cropH = vp.isMobile ? 260 : 360;
      const cropX = Math.round((vp.w - cropW) / 2);
      const cropY = vp.isMobile ? 120 : 140;

      for (const prog of progressValues) {
        const targetY = Math.round(bounds.absTop + prog * bounds.pinTravel);
        await page.evaluate(y => window.scrollTo(0, y), targetY);
        await new Promise(r => setTimeout(r, 1600));

        const stageCheck = await page.evaluate(() => {
          const stage = document.querySelector('.ovs-fin-stage');
          const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
          const r = stage.getBoundingClientRect();
          return { stageTop: Math.round(r.top), tr: window.getComputedStyle(zoom).transform };
        });
        console.log(`  progress ${prog} at Y=${targetY}: stageTop=${stageCheck.stageTop}, zoom=${stageCheck.tr}`);

        const filename = `mad_stage_${vp.name}_p${prog.toFixed(1)}.png`;
        const filepath = path.join(QA_DIR, filename);

        await page.screenshot({
          path: filepath,
          clip: { x: cropX, y: cropY, width: cropW, height: cropH }
        });
        saveArt(filepath, filename);

        const buf = fs.readFileSync(filepath);
        const png = PNG.sync.read(buf);
        capturedPngs[prog] = { png, file: filename };
      }

      const mad_01_05 = computePixelMAD(capturedPngs[0.1].png, capturedPngs[0.5].png);
      const mad_05_09 = computePixelMAD(capturedPngs[0.5].png, capturedPngs[0.9].png);
      const mad_01_09 = computePixelMAD(capturedPngs[0.1].png, capturedPngs[0.9].png);

      report.viewports[vp.name] = {
        cropRegion: { x: cropX, y: cropY, width: cropW, height: cropH },
        pixelDimensions: { width: capturedPngs[0.1].png.width, height: capturedPngs[0.1].png.height },
        mad_01_vs_05: Math.round(mad_01_05 * 100) / 100,
        mad_05_vs_09: Math.round(mad_05_09 * 100) / 100,
        mad_01_vs_09: Math.round(mad_01_09 * 100) / 100,
        files: {
          p01: capturedPngs[0.1].file,
          p05: capturedPngs[0.5].file,
          p09: capturedPngs[0.9].file
        }
      };

      console.log(`Results for ${vp.name}:`);
      console.log(`  MAD(0.1, 0.5): ${report.viewports[vp.name].mad_01_vs_05} / 255 (Photometric Pixel Motion)`);
      console.log(`  MAD(0.5, 0.9): ${report.viewports[vp.name].mad_05_vs_09} / 255 (Photometric Pixel Motion)`);
      console.log(`  MAD(0.1, 0.9): ${report.viewports[vp.name].mad_01_vs_09} / 255 (Full Motion Range)`);

      await page.close();
    }

    fs.writeFileSync(path.join(QA_DIR, 'mad_motion_results.json'), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'mad_motion_results.json'), JSON.stringify(report, null, 2));
    console.log('Real Pixel MAD measurement updated!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);
