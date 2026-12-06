import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_SHARP_DIR = 'qa/sharpness_evidence';
const QA_MAD_DIR = 'qa/mad_motion_evidence';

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
  const server = await createServer({ server: { port: 5210, hmr: false } });
  await server.listen();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const finalResults = {
    sharpness: {},
    mad: {}
  };

  try {
    // -------------------------------------------------------------
    // PART 1: 100% CROPS FOR DESKTOP & MOBILE AT PROGRESS 0.0, 0.3, 0.5
    // -------------------------------------------------------------
    const viewports = [
      { id: 'desk_dpr1', w: 1440, h: 900, dpr: 1, isMob: false },
      { id: 'desk_dpr2', w: 1440, h: 900, dpr: 2, isMob: false },
      { id: 'mob_dpr2', w: 390, h: 844, dpr: 2, isMob: true },
      { id: 'mob_dpr3', w: 390, h: 844, dpr: 3, isMob: true }
    ];

    const milestones = [
      { p: 0.0, label: 'p00_peak' },
      { p: 0.3, label: 'p03_mid' },
      { p: 0.5, label: 'p05_canopy' }
    ];

    for (const vp of viewports) {
      console.log(`\nCapturing verified crops for ${vp.id}...`);
      const page = await browser.newPage();
      await page.setViewport({
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        isMobile: vp.isMob,
        hasTouch: vp.isMob
      });

      await page.goto('http://localhost:5210/?fx=hud', { waitUntil: 'networkidle2' });
      await page.evaluate(async () => {
        if (document.fonts) await document.fonts.ready;
      });
      await new Promise(r => setTimeout(r, 800));

      // Scroll so Finale is rendered and ST initialized
      const bounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const r = fin.getBoundingClientRect();
        const absTop = r.top + window.scrollY;
        const pinTravel = fin.offsetHeight - window.innerHeight;
        return { absTop, pinTravel };
      });

      console.log(`${vp.id} bounds: absTop=${bounds.absTop}, pinTravel=${bounds.pinTravel}`);
      finalResults.sharpness[vp.id] = [];

      for (const m of milestones) {
        const y = Math.round(bounds.absTop + m.p * bounds.pinTravel + 5);
        await page.evaluate(targetY => window.scrollTo(0, targetY), y);
        await new Promise(r => setTimeout(r, 1600));

        const stageMetrics = await page.evaluate(() => {
          const stage = document.querySelector('.ovs-fin-stage');
          const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
          const img = document.querySelector('.ovs-fin-stage img');
          const rStage = stage.getBoundingClientRect();
          const rImg = img.getBoundingClientRect();
          return {
            stageTop: Math.round(rStage.top),
            tr: window.getComputedStyle(zoom).transform,
            imgW: Math.round(rImg.width),
            imgH: Math.round(rImg.height),
            src: img.currentSrc.split('/').pop()
          };
        });

        // Use crop in upper-center foliage/sky junction where branches frame the sky
        // Mobile: 200x200 centered at (195, 260)
        // Desktop: 300x300 centered at (720, 260) - captures upper tree canopy leaves & sky
        const cropW = vp.isMob ? 200 : 300;
        const cropH = vp.isMob ? 200 : 300;
        const cropX = Math.round((vp.w - cropW) / 2);
        const cropY = vp.isMob ? 160 : 120;

        const cropName = `finale_crop_${vp.id}_${m.label}.png`;
        const cropPath = path.join(QA_SHARP_DIR, cropName);

        await page.screenshot({
          path: cropPath,
          clip: { x: cropX, y: cropY, width: cropW, height: cropH }
        });
        saveArt(cropPath, cropName);

        const buf = fs.readFileSync(cropPath);
        console.log(`  ${cropName}: ${buf.length} bytes, stageTop=${stageMetrics.stageTop}, zoom=${stageMetrics.tr}`);

        finalResults.sharpness[vp.id].push({
          progress: m.p,
          label: m.label,
          transform: stageMetrics.tr,
          imgW: stageMetrics.imgW,
          imgH: stageMetrics.imgH,
          file: cropName,
          fileSize: buf.length
        });
      }

      await page.close();
    }

    // -------------------------------------------------------------
    // PART 2: REAL PIXEL MAD MEASUREMENT (Pairs 0.1/0.5 and 0.5/0.9)
    // -------------------------------------------------------------
    console.log('\n--- MEASURING REAL PIXEL MAD ---');
    const madVps = [
      { id: 'mobile_390x844', w: 390, h: 844, dpr: 2, isMob: true },
      { id: 'desktop_1440x900', w: 1440, h: 900, dpr: 1, isMob: false }
    ];

    const madProgress = [0.1, 0.5, 0.9];

    for (const mv of madVps) {
      console.log(`Auditing pixel MAD for ${mv.id}...`);
      const page = await browser.newPage();
      await page.setViewport({
        width: mv.w,
        height: mv.h,
        deviceScaleFactor: mv.dpr,
        isMobile: mv.isMob,
        hasTouch: mv.isMob
      });

      await page.goto('http://localhost:5210/?fx=hud', { waitUntil: 'networkidle2' });
      await page.evaluate(async () => {
        if (document.fonts) await document.fonts.ready;
      });
      await new Promise(r => setTimeout(r, 800));

      const bounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const r = fin.getBoundingClientRect();
        const absTop = r.top + window.scrollY;
        const pinTravel = fin.offsetHeight - window.innerHeight;
        return { absTop, pinTravel };
      });

      const pngMap = {};
      // Region captures the stage upper quadrant (pure foliage + sky, strictly excluding text & navbar)
      const cropW = Math.round(mv.w * 0.7);
      const cropH = mv.isMob ? 240 : 320;
      const cropX = Math.round((mv.w - cropW) / 2);
      const cropY = mv.isMob ? 140 : 100;

      for (const p of madProgress) {
        const y = Math.round(bounds.absTop + p * bounds.pinTravel + 5);
        await page.evaluate(targetY => window.scrollTo(0, targetY), y);
        await new Promise(r => setTimeout(r, 1600));

        const fn = `mad_real_${mv.id}_p${p.toFixed(1)}.png`;
        const fp = path.join(QA_MAD_DIR, fn);

        await page.screenshot({
          path: fp,
          clip: { x: cropX, y: cropY, width: cropW, height: cropH }
        });
        saveArt(fp, fn);

        const buf = fs.readFileSync(fp);
        const png = PNG.sync.read(buf);
        pngMap[p] = { png, file: fn, bytes: buf.length };
        console.log(`  captured ${fn} (${buf.length} bytes, ${png.width}x${png.height})`);
      }

      const mad_01_05 = computePixelMAD(pngMap[0.1].png, pngMap[0.5].png);
      const mad_05_09 = computePixelMAD(pngMap[0.5].png, pngMap[0.9].png);
      const mad_01_09 = computePixelMAD(pngMap[0.1].png, pngMap[0.9].png);

      finalResults.mad[mv.id] = {
        cropRegion: { x: cropX, y: cropY, width: cropW, height: cropH },
        pixelDimensions: { width: pngMap[0.1].png.width, height: pngMap[0.1].png.height },
        mad_01_vs_05: Math.round(mad_01_05 * 100) / 100,
        mad_05_vs_09: Math.round(mad_05_09 * 100) / 100,
        mad_01_vs_09: Math.round(mad_01_09 * 100) / 100,
        files: {
          p01: pngMap[0.1].file,
          p05: pngMap[0.5].file,
          p09: pngMap[0.9].file
        }
      };

      console.log(`REAL PIXEL MAD for ${mv.id}:`);
      console.log(`  MAD(0.1, 0.5) = ${finalResults.mad[mv.id].mad_01_vs_05} / 255`);
      console.log(`  MAD(0.5, 0.9) = ${finalResults.mad[mv.id].mad_05_vs_09} / 255`);
      console.log(`  MAD(0.1, 0.9) = ${finalResults.mad[mv.id].mad_01_vs_09} / 255`);

      await page.close();
    }

    fs.writeFileSync(path.join(QA_SHARP_DIR, 'verified_sharpness_results.json'), JSON.stringify(finalResults, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'verified_sharpness_results.json'), JSON.stringify(finalResults, null, 2));
    console.log('\nVerified crops & Real Pixel MAD completed successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);

