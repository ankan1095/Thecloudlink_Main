import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/finale_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

function computeMad(bufA, bufB) {
  const minLen = Math.min(bufA.length, bufB.length);
  let diffSum = 0;
  for (let i = 0; i < minLen; i++) {
    diffSum += Math.abs(bufA[i] - bufB[i]);
  }
  return (diffSum / minLen).toFixed(3);
}

async function main() {
  const server = await createServer({
    server: { port: 5198, hmr: false }
  });
  await server.listen();
  console.log('Test server running on port 5198');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const testResults = {
    viewports: {},
    motionProof: {},
    overflowCheck: {},
    images: {},
    ancestorCheck: {}
  };

  try {
    // 1. Ancestor and Image Checks on 390x844
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844 });
      await page.goto('http://localhost:5198/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      testResults.ancestorCheck = await page.evaluate(() => {
        const stage = document.querySelector('.ovs-fin-stage');
        const results = [];
        let el = stage ? stage.parentElement : null;
        while (el && el !== document.documentElement) {
          const cs = window.getComputedStyle(el);
          results.push({
            tag: el.tagName.toLowerCase(),
            id: el.id,
            class: el.className,
            overflow: cs.overflow,
            overflowX: cs.overflowX,
            overflowY: cs.overflowY,
            contain: cs.contain,
            transform: cs.transform,
            filter: cs.filter,
            isolation: cs.isolation
          });
          el = el.parentElement;
        }
        return results;
      });

      testResults.images = await page.evaluate(() => {
        const img = document.querySelector('.ovs-fin-stage img');
        const picture = document.querySelector('.ovs-fin-stage picture');
        const source = picture ? picture.querySelector('source') : null;
        const photo = document.querySelector('.ovs-fin-stage .ovs-photo');
        const csImg = img ? window.getComputedStyle(img) : null;
        const csPhoto = photo ? window.getComputedStyle(photo) : null;

        return {
          currentSrc: img ? img.currentSrc : null,
          naturalWidth: img ? img.naturalWidth : 0,
          naturalHeight: img ? img.naturalHeight : 0,
          sourceMedia: source ? source.getAttribute('media') : null,
          sourceSrcSet: source ? source.getAttribute('srcset') : null,
          objectFit: csImg ? csImg.objectFit : null,
          objectPosition: csImg ? csImg.objectPosition : null,
          imgFilter: csImg ? csImg.filter : null,
          photoFilter: csPhoto ? csPhoto.filter : null,
          photoBackdropFilter: csPhoto ? csPhoto.backdropFilter : null,
          dpr: window.devicePixelRatio,
          renderedWidth: img ? img.offsetWidth : 0,
          renderedHeight: img ? img.offsetHeight : 0
        };
      });

      await page.close();
    }

    // 2. Telemetry Tables for 4 Viewports (13 points Forward + 13 points Reverse)
    const viewportsToTest = [
      { name: 'Samsung Galaxy A (360x800)', w: 360, h: 800, prefix: '360' },
      { name: 'iPhone 14 (390x844)', w: 390, h: 844, prefix: '390' },
      { name: 'Google Pixel 7 (412x915)', w: 412, h: 915, prefix: '412' },
      { name: 'Desktop Full-HD (1440x900)', w: 1440, h: 900, prefix: '1440' }
    ];

    for (const vp of viewportsToTest) {
      console.log(`Testing telemetry for: ${vp.name}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: vp.w, height: vp.h });
      await page.goto('http://localhost:5198/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 800));

      const bounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const finRect = fin.getBoundingClientRect();
        const absTop = finRect.top + window.scrollY;
        const totalHeight = fin.offsetHeight;
        const vh = window.innerHeight;
        const pinTravel = totalHeight - vh;
        return {
          absTop,
          totalHeight,
          vh,
          pinTravel,
          pinEnd: absTop + pinTravel
        };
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
          const progress = st ? st.progress : -1;

          return {
            scrollY: currY,
            progress: Math.round(progress * 1000) / 1000,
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
          const progress = st ? st.progress : -1;

          return {
            scrollY: currY,
            progress: Math.round(progress * 1000) / 1000,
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

      testResults.viewports[vp.prefix] = {
        name: vp.name,
        bounds,
        forward: forwardRows,
        reverse: reverseRows
      };

      testResults.overflowCheck[vp.prefix] = await page.evaluate(() => {
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          hasOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
        };
      });

      await page.close();
    }

    // 3. Capturing 6-Stage Milestone Screenshots
    console.log('Capturing 6-stage milestone screenshots...');
    const milestoneConfigs = [
      { mode: 'light', w: 390, h: 844, prefix: 'day_390' },
      { mode: 'dark', w: 390, h: 844, prefix: 'dark_390' },
      { mode: 'light', w: 1440, h: 900, prefix: 'day_1440' },
      { mode: 'dark', w: 1440, h: 900, prefix: 'dark_1440' }
    ];

    const motionBuffers = {};

    for (const mc of milestoneConfigs) {
      console.log(`  Milestone: ${mc.prefix}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: mc.w, height: mc.h });
      await page.goto('http://localhost:5198/?fx=hud', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 800));

      if (mc.mode === 'dark') {
        await page.evaluate(() => {
          document.querySelector('.ovs-root').setAttribute('data-scheme', 'dark');
        });
      } else {
        await page.evaluate(() => {
          document.querySelector('.ovs-root').setAttribute('data-scheme', 'light');
        });
      }
      await new Promise(r => setTimeout(r, 400));

      const bounds = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const absTop = fin.getBoundingClientRect().top + window.scrollY;
        return {
          absTop,
          pinTravel: fin.offsetHeight - window.innerHeight
        };
      });

      // Stage 1: Entering (Contact form above, Finale top entering)
      await page.evaluate(y => window.scrollTo(0, y), bounds.absTop - Math.round(mc.h * 0.4));
      await new Promise(r => setTimeout(r, 1200));
      const p1 = path.join(QA_DIR, `${mc.prefix}_stage1_entering.png`);
      await page.screenshot({ path: p1 });
      saveArt(p1, `${mc.prefix}_stage1_entering.png`);

      // Stage 2: Pinned Start (Progress ~0.02, Stage Top == 0, sky zoomed-in, copy hidden)
      await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + Math.round(bounds.pinTravel * 0.02));
      await new Promise(r => setTimeout(r, 1600));
      const p2 = path.join(QA_DIR, `${mc.prefix}_stage2_pinned_start.png`);
      await page.screenshot({ path: p2 });
      saveArt(p2, `${mc.prefix}_stage2_pinned_start.png`);
      if (mc.prefix === 'day_390') motionBuffers.p01 = fs.readFileSync(p2);

      // Stage 3: Mid Zoom (Progress ~0.35, Stage Top == 0, zoom-out underway, trees expanding, copy hidden)
      await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + Math.round(bounds.pinTravel * 0.35));
      await new Promise(r => setTimeout(r, 1600));
      const p3 = path.join(QA_DIR, `${mc.prefix}_stage3_mid_zoom.png`);
      await page.screenshot({ path: p3 });
      saveArt(p3, `${mc.prefix}_stage3_mid_zoom.png`);
      if (mc.prefix === 'day_390') motionBuffers.p05 = fs.readFileSync(p3);

      // Stage 4: Zoom Finished (Progress ~0.65, Stage Top == 0, full canopy trees revealed, copy just starting)
      await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + Math.round(bounds.pinTravel * 0.65));
      await new Promise(r => setTimeout(r, 1600));
      const p4 = path.join(QA_DIR, `${mc.prefix}_stage4_zoom_finished.png`);
      await page.screenshot({ path: p4 });
      saveArt(p4, `${mc.prefix}_stage4_zoom_finished.png`);

      // Stage 5: Text Revealed (Progress ~0.85, Stage Top == 0, copy fully visible over canopy trees)
      await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + Math.round(bounds.pinTravel * 0.85));
      await new Promise(r => setTimeout(r, 1600));
      const p5 = path.join(QA_DIR, `${mc.prefix}_stage5_text_revealed.png`);
      await page.screenshot({ path: p5 });
      saveArt(p5, `${mc.prefix}_stage5_text_revealed.png`);
      if (mc.prefix === 'day_390') motionBuffers.p09 = fs.readFileSync(p5);

      // Stage 6: Docked into Footer (Progress 1.00, footer seamlessly attached)
      await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + bounds.pinTravel + 20);
      await new Promise(r => setTimeout(r, 1600));
      const p6 = path.join(QA_DIR, `${mc.prefix}_stage6_docked_footer.png`);
      await page.screenshot({ path: p6 });
      saveArt(p6, `${mc.prefix}_stage6_docked_footer.png`);

      await page.close();
    }

    // 4. Motion Proof MAD
    if (motionBuffers.p01 && motionBuffers.p05 && motionBuffers.p09) {
      testResults.motionProof = {
        mad_p01_vs_p05: computeMad(motionBuffers.p01, motionBuffers.p05),
        mad_p05_vs_p09: computeMad(motionBuffers.p05, motionBuffers.p09),
        mad_p01_vs_p09: computeMad(motionBuffers.p01, motionBuffers.p09)
      };
      console.log('Motion Proof MAD values:', testResults.motionProof);
    }

    fs.writeFileSync(path.join(QA_DIR, 'finale_audit_results.json'), JSON.stringify(testResults, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'finale_audit_results.json'), JSON.stringify(testResults, null, 2));
    console.log('Verification completed successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch(console.error);
