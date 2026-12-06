import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/followup_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function main() {
  const server = await createServer({
    server: { port: 5196, hmr: false }
  });
  await server.listen();
  console.log('Test server running on port 5196');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const reportData = {
    task1_emulation: {},
    task2_sharpness: {},
    task3_telemetry: {},
    task4_hero_viewports: {},
    consoleErrors: []
  };

  try {
    // =========================================================================
    // TASK 1: SYSTEM DARK + SITE DAY, and SYSTEM LIGHT + SITE DARK EMULATION
    // =========================================================================
    console.log('\n--- TASK 1: THEME VARIANT EMULATION ---');

    const themeCombinations = [
      { name: 'sys_dark_site_day', systemMedia: 'dark', siteScheme: 'light' },
      { name: 'sys_light_site_dark', systemMedia: 'light', siteScheme: 'dark' }
    ];

    const majorSections = [
      { id: 'hero', name: 'Hero', selector: '.ovs-hero' },
      { id: 'process', name: 'Process', selector: '#methodology' },
      { id: 'work', name: 'Work', selector: '#work' },
      { id: 'pricing', name: 'Pricing', selector: '#pricing' },
      { id: 'faq', name: 'FAQ', selector: '#faq' },
      { id: 'finale', name: 'Finale', selector: '.ovs-fin' }
    ];

    for (const combo of themeCombinations) {
      console.log(`Testing combo: ${combo.name} (system: ${combo.systemMedia}, site: ${combo.siteScheme})...`);
      const page = await browser.newPage();
      page.on('console', msg => {
        if (msg.type() === 'error') reportData.consoleErrors.push(`[${combo.name}] ${msg.text()}`);
      });

      await page.setViewport({ width: 390, height: 844 });
      await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: combo.systemMedia }]);
      await page.goto('http://localhost:5196/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      await page.evaluate((scheme) => {
        document.querySelector('.ovs-root').setAttribute('data-scheme', scheme);
      }, combo.siteScheme);
      await new Promise(r => setTimeout(r, 400));

      // Sample Stepper and Card colors to mathematically prove theme isolation
      const themeColors = await page.evaluate(() => {
        const ringCard = document.querySelector('.process-ring-card');
        const baseline = document.querySelector('.process-stepper-baseline');
        const dot = document.querySelector('.process-stepper-dot.is-upcoming');
        const root = document.querySelector('.ovs-root');
        return {
          rootScheme: root ? root.getAttribute('data-scheme') : null,
          ringCardBg: ringCard ? window.getComputedStyle(ringCard).backgroundColor : null,
          ringCardColor: ringCard ? window.getComputedStyle(ringCard).color : null,
          baselineBg: baseline ? window.getComputedStyle(baseline).backgroundColor : null,
          dotBg: dot ? window.getComputedStyle(dot).backgroundColor : null
        };
      });
      reportData.task1_emulation[combo.name] = themeColors;

      for (const sec of majorSections) {
        await page.evaluate((sel) => {
          const el = document.querySelector(sel);
          if (el) el.scrollIntoView({ behavior: 'instant' });
        }, sec.selector);
        await new Promise(r => setTimeout(r, 500));

        const filename = `${combo.name}_${sec.id}.png`;
        const p = path.join(QA_DIR, filename);
        await page.screenshot({ path: p });
        saveArt(p, filename);
      }

      await page.close();
    }

    // =========================================================================
    // TASK 2: FINALE IMAGE SHARPNESS & 100% CROPS AT PEAK ZOOM
    // =========================================================================
    console.log('\n--- TASK 2: FINALE IMAGE SHARPNESS & CROPS ---');

    // Mobile Crop at Peak Zoom
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844 });
      await page.goto('http://localhost:5196/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 800));

      const finMetrics = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        return { absTop };
      });

      // Scroll to start of Finale (peak zoom)
      await page.evaluate(y => window.scrollTo(0, y), finMetrics.absTop + 20);
      await new Promise(r => setTimeout(r, 1600));

      const mobileSharpness = await page.evaluate(() => {
        const img = document.querySelector('.ovs-fin-stage img');
        const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
        const stage = document.querySelector('.ovs-fin-stage');
        const stageRect = stage.getBoundingClientRect();
        const imgRect = img.getBoundingClientRect();

        return {
          currentSrc: img ? img.currentSrc.split('/').pop() : null,
          naturalWidth: img ? img.naturalWidth : 0,
          naturalHeight: img ? img.naturalHeight : 0,
          renderedWidth: Math.round(imgRect.width),
          renderedHeight: Math.round(imgRect.height),
          stageWidth: Math.round(stageRect.width),
          stageHeight: Math.round(stageRect.height),
          transform: window.getComputedStyle(zoom).transform,
          fullyCovers: imgRect.left <= stageRect.left && imgRect.right >= stageRect.right && imgRect.top <= stageRect.top && imgRect.bottom >= stageRect.bottom
        };
      });
      reportData.task2_sharpness.mobile = mobileSharpness;

      // Capture full viewport and 100% center crop
      const pMobFull = path.join(QA_DIR, 'finale_peak_zoom_mobile_390.png');
      await page.screenshot({ path: pMobFull });
      saveArt(pMobFull, 'finale_peak_zoom_mobile_390.png');

      const pMobCrop = path.join(QA_DIR, 'finale_100pct_crop_mobile_center.png');
      await page.screenshot({
        path: pMobCrop,
        clip: { x: 95, y: 322, width: 200, height: 200 } // Center 200x200 crop
      });
      saveArt(pMobCrop, 'finale_100pct_crop_mobile_center.png');

      await page.close();
    }

    // Desktop Crop at Peak Zoom (1440x900)
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 1440, height: 900 });
      await page.goto('http://localhost:5196/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 800));

      const finMetrics = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        return { absTop };
      });

      await page.evaluate(y => window.scrollTo(0, y), finMetrics.absTop + 20);
      await new Promise(r => setTimeout(r, 1600));

      const desktopSharpness = await page.evaluate(() => {
        const img = document.querySelector('.ovs-fin-stage img');
        const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
        const stage = document.querySelector('.ovs-fin-stage');
        const stageRect = stage.getBoundingClientRect();
        const imgRect = img.getBoundingClientRect();

        return {
          currentSrc: img ? img.currentSrc.split('/').pop() : null,
          naturalWidth: img ? img.naturalWidth : 0,
          naturalHeight: img ? img.naturalHeight : 0,
          renderedWidth: Math.round(imgRect.width),
          renderedHeight: Math.round(imgRect.height),
          stageWidth: Math.round(stageRect.width),
          stageHeight: Math.round(stageRect.height),
          transform: window.getComputedStyle(zoom).transform,
          fullyCovers: imgRect.left <= stageRect.left && imgRect.right >= stageRect.right && imgRect.top <= stageRect.top && imgRect.bottom >= stageRect.bottom
        };
      });
      reportData.task2_sharpness.desktop = desktopSharpness;

      const pDeskFull = path.join(QA_DIR, 'finale_peak_zoom_desktop_1440.png');
      await page.screenshot({ path: pDeskFull });
      saveArt(pDeskFull, 'finale_peak_zoom_desktop_1440.png');

      const pDeskCrop = path.join(QA_DIR, 'finale_100pct_crop_desktop_center.png');
      await page.screenshot({
        path: pDeskCrop,
        clip: { x: 570, y: 300, width: 300, height: 300 } // Center 300x300 crop
      });
      saveArt(pDeskCrop, 'finale_100pct_crop_desktop_center.png');

      await page.close();
    }

    // =========================================================================
    // TASK 3: 13-STEP SETTLED TABLES AT 360, 412, AND 1440 + DESKTOP MILESTONES
    // =========================================================================
    console.log('\n--- TASK 3: SETTLED TELEMETRY TABLES AT 360, 412, 1440 ---');

    const viewportsToAudit = [
      { name: 'Samsung Galaxy A (360x800)', w: 360, h: 800, key: '360' },
      { name: 'Google Pixel 7 (412x915)', w: 412, h: 915, key: '412' },
      { name: 'Desktop (1440x900)', w: 1440, h: 900, key: '1440' }
    ];

    for (const vp of viewportsToAudit) {
      console.log(`Running settled telemetry table for ${vp.name}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: vp.w, height: vp.h });
      await page.goto('http://localhost:5196/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 800));

      const bounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        const totalHeight = fin.offsetHeight;
        const vh = window.innerHeight;
        const pinTravel = totalHeight - vh;
        return { absTop, totalHeight, vh, pinTravel };
      });

      const STEPS = 12;
      const stepDist = bounds.pinTravel / STEPS;
      const forwardRows = [];
      const reverseRows = [];

      // Forward
      for (let s = 0; s <= STEPS; s++) {
        const y = Math.round(bounds.absTop + s * stepDist);
        await page.evaluate(targetY => window.scrollTo(0, targetY), y);
        await new Promise(r => setTimeout(r, 1600));

        const sample = await page.evaluate((currY) => {
          const stage = document.querySelector('.ovs-fin-stage');
          const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
          const copy = document.querySelector('.ovs-fin-stage .ovs-fin-copy');
          const fin = document.querySelector('.ovs-fin');
          const stageRect = stage.getBoundingClientRect();

          const csZoom = window.getComputedStyle(zoom);
          const tr = csZoom.transform;
          let scale = 1;
          let rotateDeg = 0;
          if (tr && tr !== 'none') {
            const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
            const a = vals[0];
            const b = vals[1];
            scale = Math.sqrt(a * a + b * b);
            rotateDeg = Math.round(Math.atan2(b, a) * (180 / Math.PI) * 10) / 10;
          }

          const csCopy = window.getComputedStyle(copy);
          const copyOpacity = parseFloat(csCopy.opacity);
          const copyVis = csCopy.visibility;
          const st = window.ScrollTrigger ? window.ScrollTrigger.getAll().find(s => s.trigger === fin) : null;

          return {
            scrollY: currY,
            progress: st ? Math.round(st.progress * 1000) / 1000 : -1,
            scale: Math.round(scale * 1000) / 1000,
            rotate: rotateDeg + '°',
            copyOpacity: Math.round(copyOpacity * 1000) / 1000,
            copyVis,
            stageTop: Math.round(stageRect.top),
            isPinned: Math.abs(stageRect.top) < 2
          };
        }, y);

        forwardRows.push(sample);
      }

      // Reverse
      for (let s = STEPS; s >= 0; s--) {
        const y = Math.round(bounds.absTop + s * stepDist);
        await page.evaluate(targetY => window.scrollTo(0, targetY), y);
        await new Promise(r => setTimeout(r, 1600));

        const sample = await page.evaluate((currY) => {
          const stage = document.querySelector('.ovs-fin-stage');
          const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
          const copy = document.querySelector('.ovs-fin-stage .ovs-fin-copy');
          const fin = document.querySelector('.ovs-fin');
          const stageRect = stage.getBoundingClientRect();

          const csZoom = window.getComputedStyle(zoom);
          const tr = csZoom.transform;
          let scale = 1;
          let rotateDeg = 0;
          if (tr && tr !== 'none') {
            const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
            const a = vals[0];
            const b = vals[1];
            scale = Math.sqrt(a * a + b * b);
            rotateDeg = Math.round(Math.atan2(b, a) * (180 / Math.PI) * 10) / 10;
          }

          const csCopy = window.getComputedStyle(copy);
          const copyOpacity = parseFloat(csCopy.opacity);
          const copyVis = csCopy.visibility;
          const st = window.ScrollTrigger ? window.ScrollTrigger.getAll().find(s => s.trigger === fin) : null;

          return {
            scrollY: currY,
            progress: st ? Math.round(st.progress * 1000) / 1000 : -1,
            scale: Math.round(scale * 1000) / 1000,
            rotate: rotateDeg + '°',
            copyOpacity: Math.round(copyOpacity * 1000) / 1000,
            copyVis,
            stageTop: Math.round(stageRect.top),
            isPinned: Math.abs(stageRect.top) < 2
          };
        }, y);

        reverseRows.unshift(sample);
      }

      reportData.task3_telemetry[vp.key] = {
        name: vp.name,
        bounds,
        forward: forwardRows,
        reverse: reverseRows
      };

      await page.close();
    }

    // =========================================================================
    // TASK 4: HERO CHECKS ON 360x640, 360x800, 390x844, 412x915
    // =========================================================================
    console.log('\n--- TASK 4: HERO VIEWPORT SAFETY & PERCENTAGE METRICS ---');

    const heroViewports = [
      { name: 'Samsung Galaxy Old (360x640)', w: 360, h: 640 },
      { name: 'Samsung Galaxy A (360x800)', w: 360, h: 800 },
      { name: 'iPhone 14 (390x844)', w: 390, h: 844 },
      { name: 'Google Pixel 7 (412x915)', w: 412, h: 915 }
    ];

    for (const hv of heroViewports) {
      console.log(`Checking Hero layout on ${hv.name}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: hv.w, height: hv.h });
      await page.goto('http://localhost:5196/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const heroMetrics = await page.evaluate(() => {
        const hero = document.querySelector('.ovs-hero');
        const copy = document.querySelector('.ovs-copy');
        const status = document.querySelector('.ovs-status');
        const h1 = document.querySelector('.ovs-h1');
        const desc = document.querySelector('.ovs-hero-desc');
        const actions = document.querySelector('.ovs-hero-actions');
        const waBtn = document.querySelector('.ovs-whatsapp-float, #whatsapp-float');
        const vh = window.innerHeight;

        const copyRect = copy.getBoundingClientRect();
        const statRect = status.getBoundingClientRect();
        const h1Rect = h1.getBoundingClientRect();
        const descRect = desc.getBoundingClientRect();
        const actRect = actions.getBoundingClientRect();
        const waRect = waBtn ? waBtn.getBoundingClientRect() : null;

        // Check if actions collide with WhatsApp button
        let waCollision = false;
        if (waRect) {
          const overlapX = !(actRect.right < waRect.left || actRect.left > waRect.right);
          const overlapY = !(actRect.bottom < waRect.top || actRect.top > waRect.bottom);
          waCollision = overlapX && overlapY;
        }

        return {
          vh,
          canopyZoneTopPct: 0,
          canopyZoneBottomPct: Math.round((statRect.top / vh) * 100),
          statusTopPct: Math.round((statRect.top / vh) * 100),
          h1TopPct: Math.round((h1Rect.top / vh) * 100),
          h1BottomPct: Math.round((h1Rect.bottom / vh) * 100),
          descTopPct: Math.round((descRect.top / vh) * 100),
          actionsTopPct: Math.round((actRect.top / vh) * 100),
          actionsBottomPct: Math.round((actRect.bottom / vh) * 100),
          waButtonTopPct: waRect ? Math.round((waRect.top / vh) * 100) : null,
          waCollision,
          hasHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
        };
      });

      reportData.task4_hero_viewports[`${hv.w}x${hv.h}`] = {
        name: hv.name,
        metrics: heroMetrics
      };

      const shotName = `hero_safe_layout_${hv.w}x${hv.h}.png`;
      const p = path.join(QA_DIR, shotName);
      await page.screenshot({ path: p });
      saveArt(p, shotName);

      await page.close();
    }

    fs.writeFileSync(path.join(QA_DIR, 'followup_audit_results.json'), JSON.stringify(reportData, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'followup_audit_results.json'), JSON.stringify(reportData, null, 2));
    console.log('Follow-up verification completed successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch(console.error);

