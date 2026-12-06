import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/followup_audit';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

// Classifier for foliage (non-sky) vs sky
function isFoliagePixel(r, g, b, a) {
  if (a < 128) return false;
  // Sky in canopy-hero is sky-blue / white / pale cyan:
  // Usually B > 140, B >= G, B > R + 10.
  // Foliage is either:
  // 1. Vibrant / medium green: G > R + 15 and G > B - 5
  // 2. Dark forest canopy / branch / shadow: G > R and G > B and brightness < 140
  // 3. Dark bark / branch: R < 80, G < 80, B < 80 (non-sky dark elements)
  // 4. Yellow-green sunlit leaves: G > 110, R > 90, B < 110, G > B + 20
  const isVibrantGreen = (g > r + 15) && (g > b - 5);
  const isDarkForest = (g > r) && (g > b) && (r + g + b < 400);
  const isBranchDark = (r < 85 && g < 85 && b < 85);
  const isSunlitGreen = (g > 110 && g > b + 20 && r > 70);
  return isVibrantGreen || isDarkForest || isBranchDark || isSunlitGreen;
}

function analyzeOuter15Percent(pngBuffer) {
  const png = PNG.sync.read(pngBuffer);
  const w = png.width;
  const h = png.height;
  const borderW = Math.round(w * 0.15);
  const borderH = Math.round(h * 0.15);

  let totalBorderPixels = 0;
  let foliagePixels = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const isBorder = (x < borderW || x >= w - borderW || y < borderH || y >= h - borderH);
      if (isBorder) {
        totalBorderPixels++;
        const idx = (w * y + x) << 2;
        const r = png.data[idx];
        const g = png.data[idx + 1];
        const b = png.data[idx + 2];
        const a = png.data[idx + 3];
        if (isFoliagePixel(r, g, b, a)) {
          foliagePixels++;
        }
      }
    }
  }

  const fraction = foliagePixels / totalBorderPixels;
  return {
    width: w,
    height: h,
    borderW,
    borderH,
    totalBorderPixels,
    foliagePixels,
    foliageFraction: Math.round(fraction * 10000) / 10000,
    foliagePercent: (fraction * 100).toFixed(2) + '%'
  };
}

async function run() {
  const server = await preview({ preview: { port: 5225 } });
  console.log('Preview server running on port 5225');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const results = {
    startFrameFoliage: {},
    heroTimeToVisible: {},
    heroSettledSteps: []
  };

  try {
    // =========================================================================
    // TASK 2: START-FRAME FOLIAGE IN OUTER 15% BORDER AT PROGRESS 0.0
    // =========================================================================
    console.log('\n--- TASK 2: START-FRAME FOLIAGE IN OUTER 15% BORDER ---');
    const viewports = [
      { name: 'mob_360x800', width: 360, height: 800, isMobile: true },
      { name: 'mob_390x844', width: 390, height: 844, isMobile: true },
      { name: 'mob_412x915', width: 412, height: 915, isMobile: true },
      { name: 'desk_1440x900', width: 1440, height: 900, isMobile: false }
    ];

    for (const vp of viewports) {
      // Test NEW scale and OLD scale (?scale=old)
      for (const scaleType of ['new', 'old']) {
        const page = await browser.newPage();
        await page.setViewport({ width: vp.width, height: vp.height, isMobile: vp.isMobile, deviceScaleFactor: 1 });
        const url = `http://localhost:5225/?fx=hud${scaleType === 'old' ? '&scale=old' : ''}`;
        await page.goto(url, { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 600));

        // Scroll to the start of Finale (progress 0.0)
        // In Finale, trigger is finEl, start is 'top top'
        await page.evaluate(() => {
          const fin = document.querySelector('.ovs-fin');
          const r = fin.getBoundingClientRect();
          window.scrollTo(0, r.top + window.scrollY);
        });
        // Settle scrub completely (2.5s)
        await new Promise(r => setTimeout(r, 2500));

        // Capture stage screenshot
        const stageEl = await page.$('.ovs-fin-stage');
        const imgBuffer = await stageEl.screenshot();
        const filename = `start_frame_${vp.name}_scale_${scaleType}.png`;
        const localPath = path.join(QA_DIR, filename);
        fs.writeFileSync(localPath, imgBuffer);
        saveArt(localPath, filename);

        const analysis = analyzeOuter15Percent(imgBuffer);
        const key = `${vp.name}_${scaleType}`;
        results.startFrameFoliage[key] = {
          viewport: `${vp.width}x${vp.height}`,
          scaleType,
          ...analysis,
          file: filename
        };
        console.log(`[${key}] Foliage fraction in outer 15%: ${analysis.foliagePercent} (${analysis.foliagePixels}/${analysis.totalBorderPixels})`);
        await page.close();
      }
    }

    // =========================================================================
    // TASK 3: HERO IMAGE TIME-TO-VISIBLE ON THROTTLED 4G
    // =========================================================================
    console.log('\n--- TASK 3: HERO IMAGE TIME-TO-VISIBLE (4G THROTTLED) ---');
    // Emulate 4G: 1.6 Mbps down (200 KB/s), 750 kbps up (93.75 KB/s), 150ms RTT
    for (const mode of [
      { name: 'mobile', width: 390, height: 844, isMobile: true },
      { name: 'desktop', width: 1440, height: 900, isMobile: false }
    ]) {
      const page = await browser.newPage();
      await page.setViewport({ width: mode.width, height: mode.height, isMobile: mode.isMobile });

      const client = await page.target().createCDPSession();
      await client.send('Network.enable');
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: (1.6 * 1024 * 1024) / 8, // 1.6 Mbps
        uploadThroughput: (750 * 1024) / 8 // 750 kbps
      });

      // Inject observer to track hero img load and first paint
      await page.evaluateOnNewDocument(() => {
        window.__timingData = {
          startTime: performance.now(),
          heroImgLoaded: null,
          heroImgPaintTime: null,
          fcp: null,
          lcp: null
        };

        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              window.__timingData.fcp = entry.startTime;
            }
            if (entry.entryType === 'largest-contentful-paint') {
              window.__timingData.lcp = entry.startTime;
            }
          }
        });
        observer.observe({ type: 'paint', buffered: true });
        observer.observe({ type: 'largest-contentful-paint', buffered: true });
      });

      const startTime = Date.now();
      await page.goto('http://localhost:5225/', { waitUntil: 'load' });

      // Poll until hero image is complete
      const imgTiming = await page.evaluate(async () => {
        const img = document.querySelector('.ovs-hero .ovs-zoom img');
        if (!img) return null;
        if (!img.complete) {
          await new Promise(resolve => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
          });
        }
        // Wait for next animation frame so it actually paints
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        
        // Find resource timing entry for the image
        const resources = performance.getEntriesByType('resource');
        const imgRes = resources.find(r => r.name.includes('canopy-hero'));

        return {
          currentSrc: img.currentSrc ? img.currentSrc.split('/').pop() : null,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          resourceResponseEnd: imgRes ? Math.round(imgRes.responseEnd) : null,
          resourceDuration: imgRes ? Math.round(imgRes.duration) : null,
          transferSize: imgRes ? imgRes.transferSize : null,
          fcp: window.__timingData.fcp ? Math.round(window.__timingData.fcp) : null,
          lcp: window.__timingData.lcp ? Math.round(window.__timingData.lcp) : null
        };
      });

      results.heroTimeToVisible[mode.name] = {
        viewport: `${mode.width}x${mode.height}`,
        ...imgTiming
      };
      console.log(`[${mode.name} 4G Throttled]:`, imgTiming);
      await page.close();
    }

    // =========================================================================
    // TASK 4: HERO TABLE RE-MEASURE WITH FULL SETTLE (>=2s per step)
    // =========================================================================
    console.log('\n--- TASK 4: HERO TABLE RE-MEASURE (FULL 2.5s SETTLE) ---');
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, isMobile: true });
      await page.goto('http://localhost:5225/?fx=hud', { waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 800));

      const steps = [];
      for (let y = 280; y <= 560; y += 40) {
        await page.evaluate(sy => window.scrollTo(0, sy), y);
        // FULL SETTLE: wait 2500ms so GSAP scrub 0.8 settles completely
        await new Promise(r => setTimeout(r, 2500));

        const step = await page.evaluate(sy => {
          const hero = document.querySelector('.ovs-hero');
          const copy = document.querySelector('.ovs-hero .ovs-copy');
          const firstCard = document.querySelector('#about');
          const vh = window.innerHeight;

          // Get ScrollTrigger progress for Hero
          let stProgress = null;
          if (window.ScrollTrigger) {
            const triggers = window.ScrollTrigger.getAll();
            const heroTrig = triggers.find(t => t.trigger === hero);
            if (heroTrig) {
              stProgress = Math.round(heroTrig.progress * 1000) / 1000;
            }
          }

          const copyRect = copy ? copy.getBoundingClientRect() : null;
          const cardRect = firstCard ? firstCard.getBoundingClientRect() : null;
          const copyOpacity = copy ? parseFloat(window.getComputedStyle(copy).opacity) : 0;
          const copyVis = copy ? window.getComputedStyle(copy).visibility : 'hidden';

          const copyInViewport = copyRect ? (copyRect.bottom > 0 && copyRect.top < vh && copyOpacity > 0.01 && copyVis !== 'hidden') : false;
          const cardInViewport = cardRect ? (cardRect.top < vh && cardRect.bottom > 0) : false;

          return {
            scrollY: sy,
            stProgress,
            copyOpacity: Math.round(copyOpacity * 1000) / 1000,
            copyVis,
            copyBottom: copyRect ? Math.round(copyRect.bottom) : null,
            firstCardTop: cardRect ? Math.round(cardRect.top) : null,
            copyInViewport,
            cardInViewport,
            isBlankSkyOnly: !copyInViewport && !cardInViewport
          };
        }, y);
        steps.push(step);
        console.log(JSON.stringify(step));
      }
      results.heroSettledSteps = steps;
      await page.close();
    }

    // Save all results
    const reportPath = path.join(QA_DIR, 'followup_audit_results.json');
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    saveArt(reportPath, 'followup_audit_results.json');
    console.log('\nAudit complete! Saved to', reportPath);

  } catch (err) {
    console.error('Error during audit:', err);
  } finally {
    await browser.close();
    await server.httpServer.close();
  }
}

run().catch(console.error);

