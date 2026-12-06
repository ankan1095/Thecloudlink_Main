import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/followup_comprehensive';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function runAudit() {
  console.log('--- STARTING COMPREHENSIVE FOLLOW-UP AUDIT ---');
  const server = await preview({ preview: { port: 5278 } });
  console.log('Preview server running on port 5278');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const auditReport = {
    realBookMetadata: {},
    refreshProof: {},
    refreshCounts: {},
    performance: {},
    fullRangeScroll: {},
    beforeAfterComparisonTable: [],
    servicesAccordionTest: {},
    crossfadeHeroAndFinale: {},
    desktop1440Verification: {},
    consoleErrors: [],
    horizontalOverflow: {}
  };

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });

    // Track console errors
    page.on('console', msg => {
      if (msg.type() === 'error') auditReport.consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => auditReport.consoleErrors.push(err.message));

    // Instrument getBoundingClientRect calls
    await page.evaluateOnNewDocument(() => {
      window.__rectCalls = 0;
      const origGetBoundingClientRect = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function() {
        window.__rectCalls++;
        return origGetBoundingClientRect.apply(this, arguments);
      };
    });

    await page.goto('http://localhost:5278/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    // =========================================================================
    // 1. REAL BOOK METADATA VERIFICATION & EXPLANATION
    // =========================================================================
    console.log('\n--- 1. REAL BOOKS IN CODE & DOM ---');
    const booksData = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('#craft .fl-book-card, [data-book-id]'));
      return cards.map((b, idx) => {
        const id = b.getAttribute('data-book-id') || `book_${idx}`;
        const ariaLabel = b.getAttribute('aria-label') || '';
        const title = ariaLabel.replace(/^Open\s+/i, '').trim();
        return {
          index: idx,
          id,
          title
        };
      });
    });
    console.log('Real Books in DOM:', booksData);
    auditReport.realBookMetadata = {
      books: booksData,
      explanation: 'Previous report used informal conversational shorthand ("Web & Cloud", "Mobile Apps", "AI Solutions"). The actual production titles defined in FLAGSHIP_BOOKS (src/components/FlagshipBooks.tsx) are: Book 0 (id: "websites") = "Websites & Web Apps", Book 1 (id: "mobile") = "Android & iOS Apps", Book 2 (id: "crm") = "Custom CRM Systems".'
    };

    // =========================================================================
    // 2. REFRESH CALL COUNTS & PROOF
    // =========================================================================
    console.log('\n--- 2. REFRESH CALL COUNTS & PROOF ---');
    const loadRefreshCount = await page.evaluate(() => window.__stRefreshCount || 0);
    console.log('Refresh count on initial load:', loadRefreshCount);

    // Scroll to craft section
    const craftTop = await page.evaluate(() => {
      const craft = document.querySelector('#craft');
      return craft ? craft.getBoundingClientRect().top + window.scrollY : 0;
    });
    await page.evaluate((y) => { window.scrollTo(0, y); }, craftTop);
    await new Promise(r => setTimeout(r, 400));

    // Capture triggers before opening book 1
    const triggersBeforeBook = await page.evaluate(() => {
      if (!window.ScrollTrigger) return [];
      return window.ScrollTrigger.getAll().map(st => ({
        triggerId: st.trigger ? st.trigger.id || st.trigger.className : 'none',
        start: Math.round(st.start),
        end: Math.round(st.end)
      }));
    });

    // (b) Open Book 1 ("Android & iOS Apps")
    const countBeforeBook = await page.evaluate(() => window.__stRefreshCount || 0);
    await page.evaluate(() => {
      const cards = document.querySelectorAll('#craft .fl-book-card, [data-book-id]');
      if (cards[1]) cards[1].click();
    });
    await new Promise(r => setTimeout(r, 600)); // wait for transition & debounced refresh
    const countAfterBook = await page.evaluate(() => window.__stRefreshCount || 0);
    const bookOpenRefreshes = countAfterBook - countBeforeBook;
    console.log(`Refresh count on opening Book 1: ${bookOpenRefreshes} (from ${countBeforeBook} to ${countAfterBook})`);

    // Capture triggers after opening book 1
    const triggersAfterBook = await page.evaluate(() => {
      if (!window.ScrollTrigger) return [];
      return window.ScrollTrigger.getAll().map(st => ({
        triggerId: st.trigger ? st.trigger.id || st.trigger.className : 'none',
        start: Math.round(st.start),
        end: Math.round(st.end)
      }));
    });

    // Close Book 1
    await page.evaluate(() => {
      const closeBtn = document.querySelector('button[aria-label="Close detail view"]');
      if (closeBtn) closeBtn.click();
    });
    await new Promise(r => setTimeout(r, 500));

    // Scroll to Services section
    const servTopPos = await page.evaluate(() => {
      const serv = document.querySelector('#services');
      return serv ? serv.getBoundingClientRect().top + window.scrollY : 0;
    });
    await page.evaluate((y) => { window.scrollTo(0, y); }, servTopPos);
    await new Promise(r => setTimeout(r, 400));

    // (c) Open Accordion Row
    const triggersBeforeAccordion = await page.evaluate(() => {
      if (!window.ScrollTrigger) return [];
      return window.ScrollTrigger.getAll().map(st => ({
        triggerId: st.trigger ? st.trigger.id || st.trigger.className : 'none',
        start: Math.round(st.start),
        end: Math.round(st.end)
      }));
    });

    const countBeforeAccordion = await page.evaluate(() => window.__stRefreshCount || 0);
    await page.evaluate(() => {
      const firstRowBtn = document.querySelector('.ovs-svc-row button');
      if (firstRowBtn) firstRowBtn.click();
    });
    await new Promise(r => setTimeout(r, 650));
    const countAfterAccordion = await page.evaluate(() => window.__stRefreshCount || 0);
    const accordionRefreshes = countAfterAccordion - countBeforeAccordion;
    console.log(`Refresh count on opening 1 Accordion row: ${accordionRefreshes} (from ${countBeforeAccordion} to ${countAfterAccordion})`);

    const triggersAfterAccordion = await page.evaluate(() => {
      if (!window.ScrollTrigger) return [];
      return window.ScrollTrigger.getAll().map(st => ({
        triggerId: st.trigger ? st.trigger.id || st.trigger.className : 'none',
        start: Math.round(st.start),
        end: Math.round(st.end)
      }));
    });

    // (d) Window Resize Refresh Count
    const countBeforeResize = await page.evaluate(() => window.__stRefreshCount || 0);
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await new Promise(r => setTimeout(r, 500));
    const countAfterResize = await page.evaluate(() => window.__stRefreshCount || 0);
    const resizeRefreshes = countAfterResize - countBeforeResize;
    console.log(`Refresh count on resize: ${resizeRefreshes}`);

    // (e) Hover on Button Inside Card
    const countBeforeHover = await page.evaluate(() => window.__stRefreshCount || 0);
    await page.hover('.ovs-svc-row button');
    await new Promise(r => setTimeout(r, 300));
    const countAfterHover = await page.evaluate(() => window.__stRefreshCount || 0);
    const hoverRefreshes = countAfterHover - countBeforeHover;
    console.log(`Refresh count on button hover: ${hoverRefreshes}`);

    auditReport.refreshCounts = {
      initialPageLoad: loadRefreshCount,
      openingOneBook: bookOpenRefreshes,
      openingOneAccordionRow: accordionRefreshes,
      windowResize: resizeRefreshes,
      buttonHover: hoverRefreshes
    };

    // Filter triggers that changed
    const triggerDeltasBook = [];
    triggersBeforeBook.forEach((before, i) => {
      const after = triggersAfterBook[i];
      if (after && (before.start !== after.start || before.end !== after.end)) {
        triggerDeltasBook.push({ triggerId: before.triggerId, before, after });
      }
    });

    const triggerDeltasAccordion = [];
    triggersBeforeAccordion.forEach((before, i) => {
      const after = triggersAfterAccordion[i];
      if (after && (before.start !== after.start || before.end !== after.end)) {
        triggerDeltasAccordion.push({ triggerId: before.triggerId, before, after });
      }
    });

    console.log(`Triggers changed after book open: ${triggerDeltasBook.length}`);
    console.log(`Triggers changed after accordion open: ${triggerDeltasAccordion.length}`);

    auditReport.refreshProof = {
      totalTriggersChangedBook: triggerDeltasBook.length,
      totalTriggersChangedAccordion: triggerDeltasAccordion.length,
      sampleBookTriggers: triggerDeltasBook.slice(0, 5),
      sampleAccordionTriggers: triggerDeltasAccordion.slice(0, 5)
    };

    // =========================================================================
    // 3. PERFORMANCE UNDER 4X CPU THROTTLING & RECT CALLS PER FRAME
    // =========================================================================
    console.log('\n--- 3. PERFORMANCE (4X CPU THROTTLING) ---');
    const client = await page.target().createCDPSession();
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    // Reset rect counter before scroll test
    await page.evaluate(() => { window.__rectCalls = 0; });

    const scrollPerf = await page.evaluate(async () => {
      const frameTimes = [];
      const startScroll = window.scrollY;

      for (let i = 0; i < 20; i++) {
        const t0 = performance.now();
        window.scrollTo(0, startScroll + (i * 25));
        await new Promise(r => requestAnimationFrame(r));
        const t1 = performance.now();
        frameTimes.push(t1 - t0);
      }

      const avgScripting = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      return {
        avgScriptingMs: Math.round(avgScripting * 100) / 100,
        maxScriptingMs: Math.round(Math.max(...frameTimes) * 100) / 100,
        rectCalls: window.__rectCalls,
        rectCallsPerFrame: Math.round(window.__rectCalls / 20)
      };
    });

    console.log('4x Throttled Scroll Performance:', scrollPerf);
    auditReport.performance = scrollPerf;
    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    // =========================================================================
    // 4. FULL-RANGE TEST ON 3 REAL BOOKS & SERVICES ACCORDION
    // =========================================================================
    console.log('\n--- 4. FULL-RANGE TEST (UNTIL COVERED, FORWARD & REVERSE) ---');
    const viewports = [
      { name: '360x800', width: 360, height: 800 },
      { name: '390x844', width: 390, height: 844 },
      { name: '412x915', width: 412, height: 915 }
    ];

    const bookKeys = [
      { idx: 0, id: 'websites', title: 'Websites & Web Apps' },
      { idx: 1, id: 'mobile', title: 'Android & iOS Apps' },
      { idx: 2, id: 'crm', title: 'Custom CRM Systems' }
    ];

    for (const vp of viewports) {
      for (const scheme of ['day', 'dark']) {
        await page.setViewport({ width: vp.width, height: vp.height, isMobile: true, hasTouch: true });
        await page.goto(`http://localhost:5278/?theme=${scheme}`, { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 400));

        for (const bk of bookKeys) {
          // Scroll to craft
          const startCraftY = await page.evaluate(() => {
            const c = document.querySelector('#craft');
            return c ? c.getBoundingClientRect().top + window.scrollY : 0;
          });
          await page.evaluate((y) => { window.scrollTo(0, y); }, startCraftY);
          await new Promise(r => setTimeout(r, 300));

          // Open the specific book
          await page.evaluate((bIdx) => {
            const cards = document.querySelectorAll('#craft .fl-book-card, [data-book-id]');
            if (cards[bIdx]) cards[bIdx].click();
          }, bk.idx);
          await new Promise(r => setTimeout(r, 600));

          // Full range scroll: from entry until #craft is covered by #services
          let step = 0;
          let isCoveredReached = false;
          let blankSteps = 0;
          let maxGap = 0;
          const stepLogs = [];

          let curY = await page.evaluate(() => window.scrollY);
          const initialScrollY = curY;

          while (!isCoveredReached && step < 60) {
            await page.evaluate((y) => { window.scrollTo(0, y); }, curY);
            await new Promise(r => setTimeout(r, 60));

            const log = await page.evaluate((sy) => {
              const craft = document.querySelector('#craft');
              const serv = document.querySelector('#services');
              const vh = window.innerHeight;

              const cRect = craft ? craft.getBoundingClientRect() : null;
              const sRect = serv ? serv.getBoundingClientRect() : null;
              const craftVis = craft ? window.getComputedStyle(craft).visibility : 'hidden';
              const isCovered = craft ? craft.classList.contains('is-covered') : false;

              const cInVp = cRect ? (cRect.bottom > 0 && cRect.top < vh) : false;
              const sInVp = sRect ? (sRect.bottom > 0 && sRect.top < vh) : false;
              const anyContentInVp = (cInVp && craftVis !== 'hidden') || sInVp;

              let gap = 0;
              if (cRect && sRect && !isCovered) {
                gap = Math.max(0, sRect.top - cRect.bottom);
              }

              const isBlankSky = !anyContentInVp;

              return {
                scrollY: sy,
                craftTop: cRect ? Math.round(cRect.top) : null,
                craftBottom: cRect ? Math.round(cRect.bottom) : null,
                servTop: sRect ? Math.round(sRect.top) : null,
                craftVis,
                isCovered,
                anyContentInVp,
                gap,
                isBlankSky
              };
            }, curY);

            stepLogs.push(log);
            if (log.isBlankSky) blankSteps++;
            if (log.gap > maxGap) maxGap = log.gap;
            if (log.isCovered) isCoveredReached = true;

            curY += 50;
            step++;
          }

          // Reverse scroll back to initial position
          for (let rY = curY; rY >= initialScrollY; rY -= 100) {
            await page.evaluate((y) => { window.scrollTo(0, y); }, rY);
            await new Promise(r => setTimeout(r, 40));
          }

          // Verify un-covered on reverse
          const reverseCheck = await page.evaluate(() => {
            const craft = document.querySelector('#craft');
            return {
              craftVis: craft ? window.getComputedStyle(craft).visibility : 'hidden',
              isCovered: craft ? craft.classList.contains('is-covered') : false
            };
          });

          // Close book
          await page.evaluate(() => {
            const closeBtn = document.querySelector('button[aria-label="Close detail view"]');
            if (closeBtn) closeBtn.click();
          });
          await new Promise(r => setTimeout(r, 400));

          const testKey = `${vp.name}_${scheme}_${bk.id}`;
          auditReport.fullRangeScroll[testKey] = {
            totalSteps: step,
            blankSteps,
            maxGap: Math.round(maxGap * 100) / 100,
            reverseRestored: reverseCheck.craftVis === 'visible' && !reverseCheck.isCovered,
            pass: blankSteps === 0 && maxGap <= 0.5
          };

          console.log(`[Full-Range ${testKey}] Steps: ${step}, Blank: ${blankSteps}, MaxGap: ${maxGap.toFixed(2)}px, ReverseRestore: ${auditReport.fullRangeScroll[testKey].reverseRestored}`);
        }
      }
    }

    // =========================================================================
    // 5. EXACT BEFORE/AFTER COMPARISON POSITIONS (3188, 3488, 3788, 4088, 4688, 5288)
    // =========================================================================
    console.log('\n--- 5. EXACT BEFORE/AFTER POSITIONS AT 360x800 ---');
    await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
    await page.goto('http://localhost:5278/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 500));

    // Open Book 1 ("Android & iOS Apps")
    const craftYPos = await page.evaluate(() => {
      const craft = document.querySelector('#craft');
      return craft ? craft.getBoundingClientRect().top + window.scrollY : 0;
    });
    await page.evaluate((y) => { window.scrollTo(0, y); }, craftYPos);
    await new Promise(r => setTimeout(r, 300));

    await page.evaluate(() => {
      const cards = document.querySelectorAll('#craft .fl-book-card, [data-book-id]');
      if (cards[1]) cards[1].click();
    });
    await new Promise(r => setTimeout(r, 600));

    const exactPositions = [3188, 3488, 3788, 4088, 4688, 5288];
    for (const sy of exactPositions) {
      await page.evaluate((y) => { window.scrollTo(0, y); }, sy);
      await new Promise(r => setTimeout(r, 200));

      const row = await page.evaluate((y) => {
        const craft = document.querySelector('#craft');
        const serv = document.querySelector('#services');
        const vh = window.innerHeight;
        const cRect = craft ? craft.getBoundingClientRect() : null;
        const sRect = serv ? serv.getBoundingClientRect() : null;
        const craftVis = craft ? window.getComputedStyle(craft).visibility : null;
        const isCovered = craft ? craft.classList.contains('is-covered') : false;

        const cInVp = cRect ? (cRect.bottom > 0 && cRect.top < vh) : false;
        const sInVp = sRect ? (sRect.bottom > 0 && sRect.top < vh) : false;

        return {
          scrollY: y,
          craftTop: cRect ? Math.round(cRect.top) : null,
          craftBottom: cRect ? Math.round(cRect.bottom) : null,
          servTop: sRect ? Math.round(sRect.top) : null,
          craftVis,
          isCovered,
          contentInViewport: (cInVp && craftVis !== 'hidden') || sInVp,
          isBlankSky: !((cInVp && craftVis !== 'hidden') || sInVp)
        };
      }, sy);

      const shotFile = `after_defect_step_y${sy}.png`;
      const localPath = path.join(QA_DIR, shotFile);
      await page.screenshot({ path: localPath });
      saveArt(localPath, shotFile);
      row.screenshot = shotFile;

      auditReport.beforeAfterComparisonTable.push(row);
      console.log(`[Exact Step y=${sy}] craftVis=${row.craftVis}, isCovered=${row.isCovered}, servTop=${row.servTop}, isBlankSky=${row.isBlankSky}`);
    }

    // =========================================================================
    // 6. SERVICES ACCORDION (OPEN 4 DIFFERENT ROWS & SCROLL THROUGH)
    // =========================================================================
    console.log('\n--- 6. SERVICES ACCORDION: OPEN 4 ROWS & FULL SCROLL ---');
    const servY = await page.evaluate(() => {
      const s = document.querySelector('#services');
      return s ? s.getBoundingClientRect().top + window.scrollY : 0;
    });
    await page.evaluate((y) => { window.scrollTo(0, y); }, servY);
    await new Promise(r => setTimeout(r, 300));

    // Open 4 accordion buttons (indices 0, 1, 2, 3)
    await page.evaluate(() => {
      const btns = document.querySelectorAll('.ovs-svc-row button');
      [0, 1, 2, 3].forEach(i => {
        if (btns[i]) btns[i].click();
      });
    });
    await new Promise(r => setTimeout(r, 600));

    // Scroll through the entire services card until next card docks
    let sY = await page.evaluate(() => window.scrollY);
    let accordionBlankSteps = 0;
    let accordionMaxGap = 0;
    let accordionCovered = false;

    for (let i = 0; i < 40; i++) {
      await page.evaluate((y) => { window.scrollTo(0, y); }, sY);
      await new Promise(r => setTimeout(r, 50));

      const step = await page.evaluate((y) => {
        const serv = document.querySelector('#services');
        const next = serv ? serv.nextElementSibling : null;
        const vh = window.innerHeight;
        const sRect = serv ? serv.getBoundingClientRect() : null;
        const nRect = next ? next.getBoundingClientRect() : null;
        const servVis = serv ? window.getComputedStyle(serv).visibility : 'hidden';
        const isCovered = serv ? serv.classList.contains('is-covered') : false;

        const sInVp = sRect ? (sRect.bottom > 0 && sRect.top < vh) : false;
        const nInVp = nRect ? (nRect.bottom > 0 && nRect.top < vh) : false;
        const anyInVp = (sInVp && servVis !== 'hidden') || nInVp;

        let gap = 0;
        if (sRect && nRect && !isCovered) {
          gap = Math.max(0, nRect.top - sRect.bottom);
        }

        return {
          scrollY: y,
          isCovered,
          isBlank: !anyInVp,
          gap
        };
      }, sY);

      if (step.isBlank) accordionBlankSteps++;
      if (step.gap > accordionMaxGap) accordionMaxGap = step.gap;
      if (step.isCovered) {
        accordionCovered = true;
        break;
      }
      sY += 50;
    }

    console.log(`Accordion Full Scroll: BlankSteps=${accordionBlankSteps}, MaxGap=${accordionMaxGap}px, Covered=${accordionCovered}`);
    auditReport.servicesAccordionTest = {
      accordionBlankSteps,
      accordionMaxGap,
      accordionCovered,
      pass: accordionBlankSteps === 0
    };

    // =========================================================================
    // 7. DESKTOP 1440x900 STACKING VERIFICATION
    // =========================================================================
    console.log('\n--- 7. DESKTOP 1440x900 STACKING VERIFICATION ---');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:5278/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 500));

    const deskCraftY = await page.evaluate(() => {
      const c = document.querySelector('#craft');
      return c ? c.getBoundingClientRect().top + window.scrollY : 0;
    });

    const deskShots = [];
    for (const offset of [0, 400, 800, 1200]) {
      const sy = Math.round(deskCraftY + offset);
      await page.evaluate((y) => { window.scrollTo(0, y); }, sy);
      await new Promise(r => setTimeout(r, 400));

      const info = await page.evaluate(() => {
        const craft = document.querySelector('#craft');
        const serv = document.querySelector('#services');
        const cRect = craft ? craft.getBoundingClientRect() : null;
        const sRect = serv ? serv.getBoundingClientRect() : null;
        return {
          craftTop: cRect ? Math.round(cRect.top) : null,
          servTop: sRect ? Math.round(sRect.top) : null,
          craftVis: craft ? window.getComputedStyle(craft).visibility : null,
          craftScale: craft ? window.getComputedStyle(craft).transform : null
        };
      });

      const shotName = `desktop_1440_stacking_offset_${offset}.png`;
      const localPath = path.join(QA_DIR, shotName);
      await page.screenshot({ path: localPath });
      saveArt(localPath, shotName);
      deskShots.push({ offset, sy, ...info, screenshot: shotName });
    }

    auditReport.desktop1440Verification = deskShots;
    console.log('Desktop 1440x900 Stacking Verified:', deskShots);

    // =========================================================================
    // 8. CROSSFADE ON THROTTLED 4G FOR HERO AND FINALE
    // =========================================================================
    console.log('\n--- 8. CROSSFADE ON THROTTLED 4G (HERO & FINALE) ---');
    await page.setViewport({ width: 390, height: 844, isMobile: true });

    // Enable throttled 4G
    await client.send('Network.enable');
    await client.send('Network.setCacheDisabled', { cacheDisabled: true });
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8
    });

    // 8A: HERO
    await page.goto('http://localhost:5278/', { waitUntil: 'domcontentloaded' });
    // Frame at ~0.2s (gradient only)
    await new Promise(r => setTimeout(r, 200));
    const hero02s = await page.evaluate(() => {
      const img = document.querySelector('.ovs-hero .ovs-zoom img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shotHero02 = await page.screenshot();
    const hero02File = 'crossfade_hero_4g_02s.png';
    fs.writeFileSync(path.join(QA_DIR, hero02File), shotHero02);
    saveArt(path.join(QA_DIR, hero02File), hero02File);

    // Frame at ~1.0s (still downloading / gradient active)
    await new Promise(r => setTimeout(r, 800));
    const hero10s = await page.evaluate(() => {
      const img = document.querySelector('.ovs-hero .ovs-zoom img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shotHero10 = await page.screenshot();
    const hero10File = 'crossfade_hero_4g_10s.png';
    fs.writeFileSync(path.join(QA_DIR, hero10File), shotHero10);
    saveArt(path.join(QA_DIR, hero10File), hero10File);

    // Frame after load settles
    await page.evaluate(async () => {
      const img = document.querySelector('.ovs-hero .ovs-zoom img');
      if (img && !img.complete) {
        await new Promise(r => img.addEventListener('load', r, { once: true }));
      }
      await new Promise(r => setTimeout(r, 600));
    });
    const heroSettled = await page.evaluate(() => {
      const img = document.querySelector('.ovs-hero .ovs-zoom img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shotHeroSettled = await page.screenshot();
    const heroSettledFile = 'crossfade_hero_4g_settled.png';
    fs.writeFileSync(path.join(QA_DIR, heroSettledFile), shotHeroSettled);
    saveArt(path.join(QA_DIR, heroSettledFile), heroSettledFile);

    // 8B: FINALE
    await page.goto('http://localhost:5278/#finale', { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 200));
    const finale02s = await page.evaluate(() => {
      const img = document.querySelector('.ovs-finale .ovs-zoom img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shotFin02 = await page.screenshot();
    const fin02File = 'crossfade_finale_4g_02s.png';
    fs.writeFileSync(path.join(QA_DIR, fin02File), shotFin02);
    saveArt(path.join(QA_DIR, fin02File), fin02File);

    await new Promise(r => setTimeout(r, 800));
    const finale10s = await page.evaluate(() => {
      const img = document.querySelector('.ovs-finale .ovs-zoom img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shotFin10 = await page.screenshot();
    const fin10File = 'crossfade_finale_4g_10s.png';
    fs.writeFileSync(path.join(QA_DIR, fin10File), shotFin10);
    saveArt(path.join(QA_DIR, fin10File), fin10File);

    await page.evaluate(async () => {
      const img = document.querySelector('.ovs-finale .ovs-zoom img');
      if (img && !img.complete) {
        await new Promise(r => img.addEventListener('load', r, { once: true }));
      }
      await new Promise(r => setTimeout(r, 600));
    });
    const finaleSettled = await page.evaluate(() => {
      const img = document.querySelector('.ovs-finale .ovs-zoom img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shotFinSettled = await page.screenshot();
    const finSettledFile = 'crossfade_finale_4g_settled.png';
    fs.writeFileSync(path.join(QA_DIR, finSettledFile), shotFinSettled);
    saveArt(path.join(QA_DIR, finSettledFile), finSettledFile);

    auditReport.crossfadeHeroAndFinale = {
      hero: { '0.2s': hero02s, '1.0s': hero10s, settled: heroSettled, files: [hero02File, hero10File, heroSettledFile] },
      finale: { '0.2s': finale02s, '1.0s': finale10s, settled: finaleSettled, files: [fin02File, fin10File, finSettledFile] }
    };

    // Horizontal overflow check
    auditReport.horizontalOverflow = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      hasOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    }));

    const reportPath = path.join(QA_DIR, 'followup_comprehensive_report.json');
    fs.writeFileSync(reportPath, JSON.stringify(auditReport, null, 2));
    saveArt(reportPath, 'followup_comprehensive_report.json');
    console.log('\n--- COMPREHENSIVE AUDIT COMPLETE! ---');

  } catch (err) {
    console.error('Audit Error:', err);
  } finally {
    await browser.close();
    await server.httpServer.close();
  }
}

runAudit().catch(console.error);
