import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/sharpness_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function run() {
  const server = await createServer({ server: { port: 5199, hmr: false } });
  await server.listen();
  console.log('Server started on port 5199');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const results = {
    finale: {},
    hero: {}
  };

  try {
    // -------------------------------------------------------------
    // FINALE SHARPNESS CROPS (Settled progress 0.0, 0.3, 0.5)
    // Mobile at DPR 2 and DPR 3; Desktop at DPR 1 and DPR 2
    // -------------------------------------------------------------
    const finaleConfigs = [
      { mode: 'mobile', w: 390, h: 844, dpr: 2, label: 'mob_dpr2' },
      { mode: 'mobile', w: 390, h: 844, dpr: 3, label: 'mob_dpr3' },
      { mode: 'desktop', w: 1440, h: 900, dpr: 1, label: 'desk_dpr1' },
      { mode: 'desktop', w: 1440, h: 900, dpr: 2, label: 'desk_dpr2' },
    ];

    const progressSteps = [
      { p: 0.0, label: 'p00_peak' },
      { p: 0.3, label: 'p03_mid' },
      { p: 0.5, label: 'p05_canopy' }
    ];

    for (const cfg of finaleConfigs) {
      console.log(`Auditing Finale on ${cfg.label} (${cfg.w}x${cfg.h}, DPR ${cfg.dpr})...`);
      const page = await browser.newPage();
      await page.setViewport({
        width: cfg.w,
        height: cfg.h,
        deviceScaleFactor: cfg.dpr,
        isMobile: cfg.mode === 'mobile',
        hasTouch: cfg.mode === 'mobile'
      });

      await page.goto('http://localhost:5199/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const finBounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        const totalHeight = fin.offsetHeight;
        const vh = window.innerHeight;
        const pinTravel = totalHeight - vh;
        return { absTop, pinTravel };
      });

      results.finale[cfg.label] = [];

      for (const step of progressSteps) {
        const targetY = Math.round(finBounds.absTop + step.p * finBounds.pinTravel);
        await page.evaluate(y => window.scrollTo(0, y), targetY);
        // Wait 1600ms for GSAP scrub to fully settle
        await new Promise(r => setTimeout(r, 1600));

        const info = await page.evaluate(() => {
          const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
          const img = document.querySelector('.ovs-fin-stage img');
          const cs = window.getComputedStyle(zoom);
          const tr = cs.transform;
          let scale = 1;
          if (tr && tr !== 'none') {
            const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
            scale = Math.sqrt(vals[0]*vals[0] + vals[1]*vals[1]);
          }
          const imgRect = img.getBoundingClientRect();
          return {
            scale: Math.round(scale * 1000) / 1000,
            currentSrc: img.currentSrc.split('/').pop(),
            imgW: Math.round(imgRect.width),
            imgH: Math.round(imgRect.height)
          };
        });

        // 100% Crop coordinates (center 200x200 for mobile, center 300x300 for desktop)
        const cropW = cfg.mode === 'mobile' ? 200 : 300;
        const cropH = cfg.mode === 'mobile' ? 200 : 300;
        const cropX = Math.round((cfg.w - cropW) / 2);
        const cropY = Math.round((cfg.h - cropH) / 2);

        const filename = `finale_crop_${cfg.label}_${step.label}.png`;
        const filepath = path.join(QA_DIR, filename);

        await page.screenshot({
          path: filepath,
          clip: { x: cropX, y: cropY, width: cropW, height: cropH }
        });
        saveArt(filepath, filename);

        results.finale[cfg.label].push({
          progress: step.p,
          scale: info.scale,
          imgW: info.imgW,
          imgH: info.imgH,
          src: info.currentSrc,
          cropFile: filename
        });
      }

      await page.close();
    }

    // -------------------------------------------------------------
    // HERO SHARPNESS CROPS (Settled progress 0.0, 0.3, 0.5)
    // -------------------------------------------------------------
    for (const cfg of finaleConfigs) {
      console.log(`Auditing Hero on ${cfg.label}...`);
      const page = await browser.newPage();
      await page.setViewport({
        width: cfg.w,
        height: cfg.h,
        deviceScaleFactor: cfg.dpr,
        isMobile: cfg.mode === 'mobile',
        hasTouch: cfg.mode === 'mobile'
      });

      await page.goto('http://localhost:5199/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const heroTravel = await page.evaluate((isMob) => {
        return isMob ? Math.round(window.innerHeight * 0.45) : window.innerHeight;
      }, cfg.mode === 'mobile');

      results.hero[cfg.label] = [];

      for (const step of progressSteps) {
        const targetY = Math.round(step.p * heroTravel);
        await page.evaluate(y => window.scrollTo(0, y), targetY);
        await new Promise(r => setTimeout(r, 1600));

        const info = await page.evaluate(() => {
          const zoom = document.querySelector('.ovs-hero .ovs-zoom');
          const img = document.querySelector('.ovs-hero img');
          const cs = window.getComputedStyle(zoom);
          const tr = cs.transform;
          let scale = 1;
          if (tr && tr !== 'none') {
            const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
            scale = Math.sqrt(vals[0]*vals[0] + vals[1]*vals[1]);
          }
          const imgRect = img ? img.getBoundingClientRect() : { width: 0, height: 0 };
          return {
            scale: Math.round(scale * 1000) / 1000,
            currentSrc: img ? img.currentSrc.split('/').pop() : null,
            imgW: Math.round(imgRect.width),
            imgH: Math.round(imgRect.height)
          };
        });

        const cropW = cfg.mode === 'mobile' ? 200 : 300;
        const cropH = cfg.mode === 'mobile' ? 200 : 300;
        const cropX = Math.round((cfg.w - cropW) / 2);
        const cropY = Math.round((cfg.h - cropH) / 2);

        const filename = `hero_crop_${cfg.label}_${step.label}.png`;
        const filepath = path.join(QA_DIR, filename);

        await page.screenshot({
          path: filepath,
          clip: { x: cropX, y: cropY, width: cropW, height: cropH }
        });
        saveArt(filepath, filename);

        results.hero[cfg.label].push({
          progress: step.p,
          scale: info.scale,
          imgW: info.imgW,
          imgH: info.imgH,
          src: info.currentSrc,
          cropFile: filename
        });
      }

      await page.close();
    }

    fs.writeFileSync(path.join(QA_DIR, 'sharpness_audit_results.json'), JSON.stringify(results, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'sharpness_audit_results.json'), JSON.stringify(results, null, 2));
    console.log('Sharpness crop audit completed successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);

