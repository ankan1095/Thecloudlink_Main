import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/followup_verified';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function run() {
  const server = await createServer({ server: { port: 5220, hmr: false } });
  await server.listen();
  console.log('Test server running on port 5220');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const fullReport = {
    networkAudit: {},
    lcpAudit: {},
    heroStepAudit: {},
    cropsAudit: {}
  };

  try {
    // =========================================================================
    // TASK 1: NETWORK LOGS & ACTUAL TRANSFER SIZES (390x844 vs 1440x900)
    // =========================================================================
    console.log('\n--- TASK 1: NETWORK LOG AUDIT ---');

    // 1A: Mobile 390x844
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      const requestedImages = [];

      page.on('response', async (res) => {
        const url = res.url();
        if (url.includes('canopy-hero')) {
          try {
            const buf = await res.buffer();
            requestedImages.push({
              url: url.split('/').pop().split('?')[0],
              status: res.status(),
              bytes: buf.length
            });
          } catch (e) {
            requestedImages.push({ url: url.split('/').pop().split('?')[0], status: res.status(), bytes: 'streamed' });
          }
        }
      });

      await page.goto('http://localhost:5220/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      // Scroll to bottom to trigger Finale lazy image
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await new Promise(r => setTimeout(r, 1000));

      fullReport.networkAudit.mobile = {
        viewport: '390x844',
        requests: requestedImages,
        onlyMobileLoaded: requestedImages.every(r => !r.url.includes('4k') && !r.url.endsWith('canopy-hero.jpg'))
      };
      console.log('Mobile Network Log:', requestedImages);
      await page.close();
    }

    // 1B: Desktop 1440x900
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 1440, height: 900 });
      const requestedImages = [];

      page.on('response', async (res) => {
        const url = res.url();
        if (url.includes('canopy-hero')) {
          try {
            const buf = await res.buffer();
            requestedImages.push({
              url: url.split('/').pop().split('?')[0],
              status: res.status(),
              bytes: buf.length
            });
          } catch (e) {
            requestedImages.push({ url: url.split('/').pop().split('?')[0], status: res.status(), bytes: 'streamed' });
          }
        }
      });

      await page.goto('http://localhost:5220/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await new Promise(r => setTimeout(r, 1000));

      fullReport.networkAudit.desktop = {
        viewport: '1440x900',
        requests: requestedImages,
        onlyDesktopLoaded: requestedImages.every(r => !r.url.includes('mobile'))
      };
      console.log('Desktop Network Log:', requestedImages);
      await page.close();
    }

    // =========================================================================
    // TASK 1B: LIGHTHOUSE / PERFORMANCE OBSERVER LCP WITH 4G THROTTLING
    // =========================================================================
    console.log('\n--- TASK 1B: 4G THROTTLED LCP MEASUREMENT ---');
    // Emulated Regular 4G: 1.6 Mbps download, 750 Kbps upload, 150ms RTT
    const network4G = {
      offline: false,
      downloadThroughput: (1.6 * 1024 * 1024) / 8, // 200 KB/s
      uploadThroughput: (750 * 1024) / 8,
      latency: 150
    };

    const lcpViewports = [
      { name: 'mobile_390x844', w: 390, h: 844, isMob: true },
      { name: 'desktop_1440x900', w: 1440, h: 900, isMob: false }
    ];

    for (const lv of lcpViewports) {
      const page = await browser.newPage();
      await page.setViewport({ width: lv.w, height: lv.h, isMobile: lv.isMob, hasTouch: lv.isMob });
      const client = await page.target().createCDPSession();
      await client.send('Network.enable');
      await client.send('Network.emulateNetworkConditions', network4G);

      await page.evaluateOnNewDocument(() => {
        window.__lcpEntries = [];
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            window.__lcpEntries.push({
              renderTime: entry.renderTime || entry.loadTime,
              element: entry.element ? entry.element.tagName + '.' + entry.element.className : null,
              size: entry.size,
              url: entry.url
            });
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      });

      await page.goto('http://localhost:5220/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 1200));

      const lcpData = await page.evaluate(() => {
        const entries = window.__lcpEntries || [];
        const last = entries[entries.length - 1];
        return {
          lcpMs: last ? Math.round(last.renderTime) : null,
          element: last ? last.element : null,
          url: last ? (last.url ? last.url.split('/').pop() : null) : null,
          all: entries
        };
      });

      fullReport.lcpAudit[lv.name] = lcpData;
      console.log(`LCP for ${lv.name} (4G Throttled): ${lcpData.lcpMs}ms, Element: ${lcpData.element}`);
      await page.close();
    }

    // =========================================================================
    // TASK 3: 100% CROPS FOR OLD (2.6/2.8) VS NEW (2.0/2.2) SCALES
    // =========================================================================
    console.log('\n--- TASK 3: OLD VS NEW PEAK SCALE CROPS ---');
    const scaleConfigs = [
      { id: 'new_scale', query: '', mobScale: 2.0, deskScale: 2.2, label: 'NEW (2.0 mob / 2.2 desk)' },
      { id: 'old_scale', query: '&scale=old', mobScale: 2.6, deskScale: 2.8, label: 'OLD (2.6 mob / 2.8 desk)' }
    ];

    const cropMilestones = [
      { p: 0.0, label: 'p00_peak' },
      { p: 0.3, label: 'p03_mid' },
      { p: 0.5, label: 'p05_canopy' }
    ];

    for (const sc of scaleConfigs) {
      console.log(`Auditing crops for scale config: ${sc.label}...`);
      fullReport.cropsAudit[sc.id] = { mobile: [], desktop: [] };

      // Mobile
      {
        const page = await browser.newPage();
        await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
        await page.goto(`http://localhost:5220/?fx=hud${sc.query}`, { waitUntil: 'networkidle2' });
        await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; });
        await new Promise(r => setTimeout(r, 600));

        const bounds = await page.evaluate(() => {
          const fin = document.querySelector('.ovs-fin');
          const absTop = fin.getBoundingClientRect().top + window.scrollY;
          const pinTravel = fin.offsetHeight - window.innerHeight;
          return { absTop, pinTravel };
        });

        for (const m of cropMilestones) {
          const y = Math.round(bounds.absTop + m.p * bounds.pinTravel + 5);
          await page.evaluate(targetY => window.scrollTo(0, targetY), y);
          await new Promise(r => setTimeout(r, 1600));

          const cropFile = `crop_compare_${sc.id}_mob_${m.label}.png`;
          const cropPath = path.join(QA_DIR, cropFile);
          await page.screenshot({
            path: cropPath,
            clip: { x: 95, y: 322, width: 200, height: 200 } // Center 200x200 crop
          });
          saveArt(cropPath, cropFile);

          const scaleVal = await page.evaluate(() => {
            const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
            const tr = window.getComputedStyle(zoom).transform;
            if (tr && tr !== 'none') {
              const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
              return Math.round(Math.sqrt(vals[0]*vals[0] + vals[1]*vals[1]) * 1000) / 1000;
            }
            return 1;
          });

          fullReport.cropsAudit[sc.id].mobile.push({ progress: m.p, scale: scaleVal, file: cropFile });
        }
        await page.close();
      }

      // Desktop
      {
        const page = await browser.newPage();
        await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
        await page.goto(`http://localhost:5220/?fx=hud${sc.query}`, { waitUntil: 'networkidle2' });
        await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; });
        await new Promise(r => setTimeout(r, 600));

        const bounds = await page.evaluate(() => {
          const fin = document.querySelector('.ovs-fin');
          const absTop = fin.getBoundingClientRect().top + window.scrollY;
          const pinTravel = fin.offsetHeight - window.innerHeight;
          return { absTop, pinTravel };
        });

        for (const m of cropMilestones) {
          const y = Math.round(bounds.absTop + m.p * bounds.pinTravel + 5);
          await page.evaluate(targetY => window.scrollTo(0, targetY), y);
          await new Promise(r => setTimeout(r, 1600));

          const cropFile = `crop_compare_${sc.id}_desk_${m.label}.png`;
          const cropPath = path.join(QA_DIR, cropFile);
          await page.screenshot({
            path: cropPath,
            clip: { x: 570, y: 300, width: 300, height: 300 } // Center 300x300 crop
          });
          saveArt(cropPath, cropFile);

          const scaleVal = await page.evaluate(() => {
            const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
            const tr = window.getComputedStyle(zoom).transform;
            if (tr && tr !== 'none') {
              const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
              return Math.round(Math.sqrt(vals[0]*vals[0] + vals[1]*vals[1]) * 1000) / 1000;
            }
            return 1;
          });

          fullReport.cropsAudit[sc.id].desktop.push({ progress: m.p, scale: scaleVal, file: cropFile });
        }
        await page.close();
      }
    }

    // =========================================================================
    // TASK 5: HERO SCRUB SKY-ONLY CHECK (Content per 40px scroll step at end of track)
    // =========================================================================
    console.log('\n--- TASK 5: HERO SCRUB BLANK-SKY VERIFICATION ---');
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.goto('http://localhost:5220/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const heroInfo = await page.evaluate(() => {
        const hero = document.querySelector('.ovs-hero');
        const vh = window.innerHeight;
        const heroTravel = Math.round(vh * 0.45); // 380px on 844vh
        const nextCard = hero.nextElementSibling;
        return { vh, heroTravel, nextCardTag: nextCard ? nextCard.tagName : null };
      });

      const stepSamples = [];
      // Sample from scrollY = 280px (progress ~0.74, copy starting to fade) to scrollY = 560px in 40px steps
      for (let y = 280; y <= 560; y += 40) {
        await page.evaluate(currY => window.scrollTo(0, currY), y);
        await new Promise(r => setTimeout(r, 600));

        const sample = await page.evaluate((currY, vh) => {
          const hero = document.querySelector('.ovs-hero');
          const copy = document.querySelector('.ovs-hero .ovs-copy');
          const firstCard = document.querySelector('#about, [data-card-index="0"], .ovs-stack-card');
          
          const copyRect = copy.getBoundingClientRect();
          const cardRect = firstCard ? firstCard.getBoundingClientRect() : null;
          const copyOpacity = parseFloat(window.getComputedStyle(copy).opacity);
          const copyVis = window.getComputedStyle(copy).visibility;

          // Check if viewport contains visible hero text OR incoming first card
          const copyInViewport = copyVis !== 'hidden' && copyOpacity > 0.02 && copyRect.bottom > 0 && copyRect.top < vh;
          const cardInViewport = cardRect ? (cardRect.top < vh && cardRect.bottom > 0) : false;
          const isBlankSkyOnly = !copyInViewport && !cardInViewport;

          return {
            scrollY: currY,
            copyOpacity: Math.round(copyOpacity * 1000) / 1000,
            copyVis,
            copyBottom: Math.round(copyRect.bottom),
            firstCardTop: cardRect ? Math.round(cardRect.top) : null,
            firstCardBottom: cardRect ? Math.round(cardRect.bottom) : null,
            copyInViewport,
            cardInViewport,
            isBlankSkyOnly
          };
        }, y, heroInfo.vh);

        stepSamples.push(sample);
      }

      fullReport.heroStepAudit = {
        viewport: '390x844',
        travel: heroInfo.heroTravel,
        steps: stepSamples,
        hasBlankSkyBug: stepSamples.some(s => s.isBlankSkyOnly)
      };
      console.log('Hero Step Scroll Audit:', stepSamples);
      await page.close();
    }

    fs.writeFileSync(path.join(QA_DIR, 'verified_all_results.json'), JSON.stringify(fullReport, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'verified_all_results.json'), JSON.stringify(fullReport, null, 2));
    console.log('All verification tasks finished successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);

