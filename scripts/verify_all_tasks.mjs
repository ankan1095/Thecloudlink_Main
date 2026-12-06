import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/final_verification';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function run() {
  const server = await preview({ preview: { port: 5260 } });
  console.log('Preview server running on port 5260');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const report = {
    task1: {
      stepLogs: {},
      pass: true,
      consoleErrors: []
    },
    task2: {
      crossfade: {},
      heroDesktopZoom: {},
      scrollWindow: {}
    }
  };

  try {
    // =========================================================================
    // TASK 1: COMPREHENSIVE VERIFICATION ACROSS VIEWPORTS, BOOKS & ACCORDION
    // =========================================================================
    console.log('\n========================================');
    console.log('TASK 1: STACKCARD BLANK AREA VERIFICATION');
    console.log('========================================');

    const testVps = [
      { name: '360x800', width: 360, height: 800, isMobile: true },
      { name: '390x844', width: 390, height: 844, isMobile: true },
      { name: '412x915', width: 412, height: 915, isMobile: true },
      { name: '768x1024', width: 768, height: 1024, isMobile: true }
    ];

    for (const vp of testVps) {
      for (const scheme of ['day', 'dark']) {
        const page = await browser.newPage();
        await page.setViewport({ width: vp.width, height: vp.height, isMobile: vp.isMobile, hasTouch: vp.isMobile });

        const pageErrors = [];
        page.on('console', msg => {
          if (msg.type() === 'error') pageErrors.push(msg.text());
        });
        page.on('pageerror', err => pageErrors.push(err.message));

        await page.goto(`http://localhost:5260/?theme=${scheme}`, { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 600));

        // Test each of the 3 books
        for (let bookIdx = 0; bookIdx < 3; bookIdx++) {
          // Scroll to craft section
          const craftY = await page.evaluate(() => {
            const craft = document.querySelector('#craft');
            return craft ? craft.getBoundingClientRect().top + window.scrollY : 0;
          });
          await page.evaluate(y => window.scrollTo(0, y), craftY);
          await new Promise(r => setTimeout(r, 400));

          // Open the book
          const opened = await page.evaluate((bIdx) => {
            const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
            if (books[bIdx]) {
              books[bIdx].click();
              return true;
            }
            return false;
          }, bookIdx);

          await new Promise(r => setTimeout(r, 500));

          // Step scroll through the opened book and into Services
          const startY = await page.evaluate(() => window.scrollY);
          let blankCount = 0;
          let maxGap = 0;

          // Scroll forward 25 steps (50px each)
          for (let step = 0; step <= 25; step++) {
            const curY = startY + (step * 50);
            await page.evaluate(y => window.scrollTo(0, y), curY);
            await new Promise(r => setTimeout(r, 100));

            const stepInfo = await page.evaluate(sy => {
              const craft = document.querySelector('#craft');
              const serv = document.querySelector('#services');
              const vh = window.innerHeight;
              const cRect = craft ? craft.getBoundingClientRect() : null;
              const sRect = serv ? serv.getBoundingClientRect() : null;
              const craftVis = craft ? window.getComputedStyle(craft).visibility : null;
              const isCovered = craft ? craft.classList.contains('is-covered') : false;

              const cInVp = cRect ? (cRect.top < vh && cRect.bottom > 0) : false;
              const sInVp = sRect ? (sRect.top < vh && sRect.bottom > 0) : false;

              // Gap between craft bottom and services top
              let gap = 0;
              if (cRect && sRect && !isCovered) {
                gap = Math.max(0, sRect.top - cRect.bottom);
              }

              const isBlankSky = !sInVp && (!cInVp || craftVis === 'hidden');

              return {
                scrollY: sy,
                cInVp,
                sInVp,
                craftVis,
                isCovered,
                gap,
                isBlankSky
              };
            }, curY);

            if (stepInfo.isBlankSky) blankCount++;
            if (stepInfo.gap > maxGap) maxGap = stepInfo.gap;
          }

          // Test reverse scroll back to startY
          for (let step = 25; step >= 0; step -= 5) {
            const curY = startY + (step * 50);
            await page.evaluate(y => window.scrollTo(0, y), curY);
            await new Promise(r => setTimeout(r, 80));
          }

          // Close book
          await page.evaluate(() => {
            const closeBtn = document.querySelector('button[aria-label="Close detail view"]');
            if (closeBtn) closeBtn.click();
          });
          await new Promise(r => setTimeout(r, 400));

          const testKey = `${vp.name}_${scheme}_book${bookIdx}`;
          report.task1.stepLogs[testKey] = {
            blankCount,
            maxGap,
            passed: blankCount === 0 && maxGap <= 120
          };
          console.log(`[${testKey}] Blank steps: ${blankCount}, Max gap: ${maxGap}px -> ${blankCount === 0 ? 'PASS' : 'FAIL'}`);
        }

        // Horizontal overflow check
        const hasHScroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        if (hasHScroll) {
          console.warn(`WARNING: Horizontal scroll detected on ${vp.name}!`);
        }

        if (pageErrors.length > 0) {
          report.task1.consoleErrors.push({ vp: vp.name, errors: pageErrors });
        }

        await page.close();
      }
    }

    // Flat mode verification (?stack=flat)
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, isMobile: true });
      await page.goto('http://localhost:5260/?stack=flat', { waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 500));
      const flatPositions = await page.evaluate(() => {
        const cards = document.querySelectorAll('.stack-card');
        return Array.from(cards).map(c => window.getComputedStyle(c).position);
      });
      console.log('Flat mode positions (all relative?):', flatPositions.every(p => p === 'relative'));
      await page.close();
    }

    // =========================================================================
    // TASK 2: OPACITY CROSSFADE & HERO DESKTOP PEAK 2.6
    // =========================================================================
    console.log('\n========================================');
    console.log('TASK 2: HERO CHANGES & OPACITY CROSSFADE');
    console.log('========================================');

    // 2A: Throttled 4G Hero & Finale Image Crossfade
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, isMobile: true });

      const client = await page.target().createCDPSession();
      await client.send('Network.enable');
      await client.send('Network.setCacheDisabled', { cacheDisabled: true });
      // Throttled 4G
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: (1.6 * 1024 * 1024) / 8,
        uploadThroughput: (750 * 1024) / 8
      });

      await page.goto('http://localhost:5260/', { waitUntil: 'domcontentloaded' });
      // Sample early frame before image finishes downloading (showing solid sky gradient)
      await new Promise(r => setTimeout(r, 1200));

      const earlyState = await page.evaluate(() => {
        const img = document.querySelector('.ovs-hero .ovs-zoom img');
        return {
          imgComplete: img ? img.complete : null,
          imgOpacity: img ? window.getComputedStyle(img).opacity : null,
          imgTransition: img ? window.getComputedStyle(img).transition : null
        };
      });

      const shotEarly = await page.screenshot();
      const earlyFile = 'hero_crossfade_early_gradient.png';
      fs.writeFileSync(path.join(QA_DIR, earlyFile), shotEarly);
      saveArt(path.join(QA_DIR, earlyFile), earlyFile);

      // Wait for image to complete
      await page.evaluate(async () => {
        const img = document.querySelector('.ovs-hero .ovs-zoom img');
        if (img && !img.complete) {
          await new Promise(r => img.addEventListener('load', r, { once: true }));
        }
        await new Promise(r => setTimeout(r, 600)); // wait for 0.5s transition to finish
      });

      const settledState = await page.evaluate(() => {
        const img = document.querySelector('.ovs-hero .ovs-zoom img');
        return {
          imgComplete: img ? img.complete : null,
          imgOpacity: img ? window.getComputedStyle(img).opacity : null
        };
      });

      const shotSettled = await page.screenshot();
      const settledFile = 'hero_crossfade_settled_photo.png';
      fs.writeFileSync(path.join(QA_DIR, settledFile), shotSettled);
      saveArt(path.join(QA_DIR, settledFile), settledFile);

      report.task2.crossfade = {
        earlyState,
        settledState,
        earlyFile,
        settledFile
      };
      console.log('Crossfade early state (gradient active):', earlyState);
      console.log('Crossfade settled state (photo 100%):', settledState);

      await page.close();
    }

    // 2B: Hero Desktop Peak Scale 2.6 (Screenshots at 0.0, 0.5, 1.0)
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 1440, height: 900 });
      await page.goto('http://localhost:5260/', { waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 600));

      // Hero scroll travel on desktop is window.innerHeight (900px)
      const shots = [];
      for (const progress of [0.0, 0.5, 1.0]) {
        const sy = Math.round(progress * 900);
        await page.evaluate(y => window.scrollTo(0, y), sy);
        await new Promise(r => setTimeout(r, 1500));

        const info = await page.evaluate(() => {
          const zoom = document.querySelector('.ovs-hero .ovs-zoom');
          const copy = document.querySelector('.ovs-hero .ovs-copy');
          return {
            zoomTransform: zoom ? window.getComputedStyle(zoom).transform : null,
            copyOpacity: copy ? window.getComputedStyle(copy).opacity : null
          };
        });

        const filename = `hero_desktop_peak26_p${(progress * 10).toFixed(0).padStart(2, '0')}.png`;
        const localPath = path.join(QA_DIR, filename);
        await page.screenshot({ path: localPath });
        saveArt(localPath, filename);

        shots.push({ progress, scrollY: sy, ...info, file: filename });
      }

      report.task2.heroDesktopZoom = shots;
      console.log('Hero Desktop Peak 2.6 Shots:', shots);
      await page.close();
    }

    // 2C: Exact Scroll Window Audit (Neither copy nor card visible)
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, isMobile: true });
      await page.goto('http://localhost:5260/', { waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 600));

      const windowAudit = [];
      for (let y = 300; y <= 420; y += 10) {
        await page.evaluate(sy => window.scrollTo(0, sy), y);
        await new Promise(r => setTimeout(r, 1500));

        const step = await page.evaluate(sy => {
          const copy = document.querySelector('.ovs-hero .ovs-copy');
          const card = document.querySelector('#about');
          const img = document.querySelector('.ovs-hero .ovs-zoom img');
          const vh = window.innerHeight;

          const copyRect = copy ? copy.getBoundingClientRect() : null;
          const cardRect = card ? card.getBoundingClientRect() : null;
          const copyOpacity = copy ? parseFloat(window.getComputedStyle(copy).opacity) : 0;

          const readableCopyInVp = copyOpacity >= 0.15 && copyRect && copyRect.bottom > 0 && copyRect.top < vh;
          const cardInVp = cardRect && cardRect.top < vh && cardRect.bottom > 0;
          const imgVisible = img && window.getComputedStyle(img).opacity !== '0';

          return {
            scrollY: sy,
            copyOpacity: Math.round(copyOpacity * 1000) / 1000,
            cardTop: cardRect ? Math.round(cardRect.top) : null,
            readableCopyInVp,
            cardInVp,
            isNeitherReadableCopyNorCard: !readableCopyInVp && !cardInVp,
            imgVisible
          };
        }, y);

        windowAudit.push(step);
      }

      report.task2.scrollWindow = windowAudit;
      console.log('\nExact Scroll Window Audit (300-420px):');
      for (const w of windowAudit) {
        console.log(`scrollY ${w.scrollY}: copyOp=${w.copyOpacity}, cardTop=${w.cardTop}, gap=${w.isNeitherReadableCopyNorCard}, bgVisible=${w.imgVisible}`);
      }

      await page.close();
    }

    const reportFile = path.join(QA_DIR, 'final_verification_report.json');
    fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
    saveArt(reportFile, 'final_verification_report.json');
    console.log('\nAll tests complete! Report saved.');

  } catch (e) {
    console.error('Test execution error:', e);
  } finally {
    await browser.close();
    await server.httpServer.close();
  }
}

run().catch(console.error);

