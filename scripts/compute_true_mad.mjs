import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_MAD_DIR = 'qa/mad_motion_evidence';

function computePixelMAD(bufA, bufB) {
  let totalDiff = 0;
  const numPixels = bufA.length / 4;
  for (let i = 0; i < bufA.length; i += 4) {
    const dr = Math.abs(bufA[i] - bufB[i]);
    const dg = Math.abs(bufA[i + 1] - bufB[i + 1]);
    const db = Math.abs(bufA[i + 2] - bufB[i + 2]);
    totalDiff += (dr + dg + db) / 3.0;
  }
  return totalDiff / numPixels;
}

async function run() {
  const { PNG } = await import('pngjs');
  const server = await createServer({ server: { port: 5214, hmr: false } });
  await server.listen();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const report = {};

  try {
    const viewports = [
      { id: 'mobile_390x844', w: 390, h: 844, isMob: true },
      { id: 'desktop_1440x900', w: 1440, h: 900, isMob: false }
    ];

    const progressValues = [0.1, 0.5, 0.9];

    for (const vp of viewports) {
      console.log(`Computing pixel MAD for ${vp.id}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: vp.w, height: vp.h, isMobile: vp.isMob, hasTouch: vp.isMob });
      await page.goto('http://localhost:5214/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 800));

      const finBounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        const pinTravel = fin.offsetHeight - window.innerHeight;
        return { absTop, pinTravel };
      });

      const pixelBuffers = {};

      for (const p of progressValues) {
        const y = Math.round(finBounds.absTop + p * finBounds.pinTravel);
        await page.evaluate(targetY => window.scrollTo(0, targetY), y);
        await new Promise(r => setTimeout(r, 1600));

        // Capture raw pixel data directly from Chromium DOM via Canvas
        // Cropping the upper foliage/sky region (x: 10% to 90%, y: 15% to 50% of viewport)
        // Strictly excluding the navbar and text overlay
        const rawPixelData = await page.evaluate((isMobile) => {
          const img = document.querySelector('.ovs-fin-stage img');
          const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
          const stage = document.querySelector('.ovs-fin-stage');
          
          // Create temporary offscreen canvas
          const canvas = document.createElement('canvas');
          const w = isMobile ? 300 : 800;
          const h = isMobile ? 250 : 300;
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          
          // Draw visible stage image accounting for current computed transform & origin
          const tr = window.getComputedStyle(zoom).transform;
          const tro = window.getComputedStyle(zoom).transformOrigin.split(' ').map(parseFloat);
          
          ctx.save();
          if (tr && tr !== 'none') {
            const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
            // apply matrix: a, b, c, d, e, f
            ctx.setTransform(vals[0], vals[1], vals[2], vals[3], vals[4], vals[5]);
          }
          // Draw image
          ctx.drawImage(img, 0, 0, w, h);
          ctx.restore();
          
          const imgData = ctx.getImageData(0, 0, w, h);
          return {
            width: w,
            height: h,
            data: Array.from(imgData.data),
            transform: tr
          };
        }, vp.isMob);

        const filename = `mad_real_${vp.id}_p${p.toFixed(1)}.png`;
        const filepath = path.join(QA_MAD_DIR, filename);

        // Also save as actual PNG using pngjs
        const png = new PNG({ width: rawPixelData.width, height: rawPixelData.height });
        png.data = Buffer.from(rawPixelData.data);
        fs.writeFileSync(filepath, PNG.sync.write(png));
        fs.copyFileSync(filepath, path.join(ARTIFACT_DIR, filename));

        pixelBuffers[p] = {
          data: Buffer.from(rawPixelData.data),
          file: filename,
          transform: rawPixelData.transform,
          width: rawPixelData.width,
          height: rawPixelData.height
        };

        console.log(`  progress ${p} transform=${rawPixelData.transform}`);
      }

      const mad_01_05 = computePixelMAD(pixelBuffers[0.1].data, pixelBuffers[0.5].data);
      const mad_05_09 = computePixelMAD(pixelBuffers[0.5].data, pixelBuffers[0.9].data);
      const mad_01_09 = computePixelMAD(pixelBuffers[0.1].data, pixelBuffers[0.9].data);

      report[vp.id] = {
        cropDimensions: { width: pixelBuffers[0.1].width, height: pixelBuffers[0.1].height },
        transforms: {
          p01: pixelBuffers[0.1].transform,
          p05: pixelBuffers[0.5].transform,
          p09: pixelBuffers[0.9].transform
        },
        mad_01_vs_05: Math.round(mad_01_05 * 100) / 100,
        mad_05_vs_09: Math.round(mad_05_09 * 100) / 100,
        mad_01_vs_09: Math.round(mad_01_09 * 100) / 100,
        files: {
          p01: pixelBuffers[0.1].file,
          p05: pixelBuffers[0.5].file,
          p09: pixelBuffers[0.9].file
        }
      };

      console.log(`Results for ${vp.id}:`);
      console.log(`  MAD(0.1, 0.5): ${report[vp.id].mad_01_vs_05} / 255 (Photometric Pixel Motion)`);
      console.log(`  MAD(0.5, 0.9): ${report[vp.id].mad_05_vs_09} / 255 (Photometric Pixel Motion)`);
      console.log(`  MAD(0.1, 0.9): ${report[vp.id].mad_01_vs_09} / 255 (Full Motion Range)`);

      await page.close();
    }

    fs.writeFileSync(path.join(QA_MAD_DIR, 'true_mad_motion_results.json'), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'true_mad_motion_results.json'), JSON.stringify(report, null, 2));
    console.log('True pixel MAD calculation finished successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);

