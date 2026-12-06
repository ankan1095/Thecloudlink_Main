import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_OUT_DIR = 'qa/final_fix_evidence';

if (!fs.existsSync(QA_OUT_DIR)) {
  fs.mkdirSync(QA_OUT_DIR, { recursive: true });
}

function saveScreenshot(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function runStepScrollGapTest(page, width, height, dpr) {
  return await page.evaluate(async (w, h) => {
    const totalH = document.documentElement.scrollHeight;
    const stepSize = 150;
    const forwardGaps = [];
    const reverseGaps = [];

    // Forward 150px step scroll
    for (let y = 0; y <= totalH; y += stepSize) {
      window.scrollTo(0, y);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      // Probe center, top-third, bottom-third
      const pts = [
        [w / 2, h / 2],
        [w / 2, h * 0.25],
        [w / 2, h * 0.75]
      ];
      let hasVisible = false;
      for (const [px, py] of pts) {
        const els = document.elementsFromPoint(px, py);
        for (const el of els) {
          if (el.tagName !== 'HTML' && el.tagName !== 'BODY' && !el.classList.contains('ovs-fixed-backdrop')) {
            const txt = (el.innerText || '').trim();
            const comp = window.getComputedStyle(el);
            if (comp.visibility !== 'hidden' && comp.opacity !== '0' && (txt.length > 0 || el.tagName === 'IMG' || el.tagName === 'CANVAS' || el.tagName === 'SVG' || el.classList.contains('stack-card') || el.classList.contains('ovs-sticky-card'))) {
              hasVisible = true;
              break;
            }
          }
        }
        if (hasVisible) break;
      }

      if (!hasVisible) {
        forwardGaps.push({ scrollY: y, viewport: `${w}x${h}` });
      }
    }

    // Reverse 150px step scroll
    for (let y = totalH; y >= 0; y -= stepSize) {
      window.scrollTo(0, y);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      const pts = [
        [w / 2, h / 2],
        [w / 2, h * 0.25],
        [w / 2, h * 0.75]
      ];
      let hasVisible = false;
      for (const [px, py] of pts) {
        const els = document.elementsFromPoint(px, py);
        for (const el of els) {
          if (el.tagName !== 'HTML' && el.tagName !== 'BODY' && !el.classList.contains('ovs-fixed-backdrop')) {
            const txt = (el.innerText || '').trim();
            const comp = window.getComputedStyle(el);
            if (comp.visibility !== 'hidden' && comp.opacity !== '0' && (txt.length > 0 || el.tagName === 'IMG' || el.tagName === 'CANVAS' || el.tagName === 'SVG' || el.classList.contains('stack-card') || el.classList.contains('ovs-sticky-card'))) {
              hasVisible = true;
              break;
            }
          }
        }
        if (hasVisible) break;
      }

      if (!hasVisible) {
        reverseGaps.push({ scrollY: y, viewport: `${w}x${h}` });
      }
    }

    // Return to top
    window.scrollTo(0, 0);

    return {
      viewport: `${w}x${h}`,
      totalScrollHeight: totalH,
      forwardSteps: Math.floor(totalH / stepSize) + 1,
      reverseSteps: Math.floor(totalH / stepSize) + 1,
      forwardGapCount: forwardGaps.length,
      forwardGaps,
      reverseGapCount: reverseGaps.length,
      reverseGaps
    };
  }, width, height);
}

async function captureModeScreenshots(page, prefix) {
  const targets = [
    { name: 'hero', selector: '#hero' },
    { name: 'about', selector: '#about' },
    { name: 'flagship', selector: '#work' },
    { name: 'process', selector: '#process' },
    { name: 'privacy', selector: '#privacy' },
    { name: 'written_agreement', selector: '#written-agreement' },
    { name: 'finale', selector: '[data-sec="finale"]' }
  ];

  for (const t of targets) {
    const el = await page.$(t.selector);
    if (el) {
      await page.evaluate(sel => {
        const target = document.querySelector(sel);
        if (target) {
          target.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
      }, t.selector);
      await new Promise(r => setTimeout(r, 250));

      const filename = `${prefix}_${t.name}.png`;
      const outPath = path.join(QA_OUT_DIR, filename);
      await page.screenshot({ path: outPath });
      saveScreenshot(outPath, filename);
    }
  }
}

async function main() {
  const server = await createServer({
    server: { port: 5199, watch: { ignored: ['**/*'] }, hmr: false }
  });
  await server.listen();
  console.log('Verification server running on port 5199');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  try {
    const viewports = [
      { w: 360, h: 800, name: '360x800' },
      { w: 390, h: 844, name: '390x844' },
      { w: 412, h: 915, name: '412x915' },
      { w: 768, h: 1024, name: '768x1024' }
    ];

    const gapAuditResults = [];

    // 1. Step-scroll gap audit on all 4 viewports
    for (const vp of viewports) {
      console.log(`Auditing 150px forward + reverse scroll on ${vp.name}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 2, isMobile: true });
      await page.goto('http://localhost:5199', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const gapResult = await runStepScrollGapTest(page, vp.w, vp.h, 2);
      gapAuditResults.push(gapResult);
      await page.close();
    }

    // 2. Light & Dark Screenshots on 360x800
    console.log('Capturing Light mode mobile screenshots...');
    const page360 = await browser.newPage();
    await page360.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true });
    await page360.goto('http://localhost:5199', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    // Ensure Light mode
    await page360.evaluate(() => {
      document.documentElement.setAttribute('data-scheme', 'light');
    });
    await captureModeScreenshots(page360, 'mobile_360_light');

    // Dark mode
    console.log('Capturing Dark mode mobile screenshots...');
    await page360.evaluate(() => {
      document.documentElement.setAttribute('data-scheme', 'dark');
    });
    await new Promise(r => setTimeout(r, 300));
    await captureModeScreenshots(page360, 'mobile_360_dark');

    // Switch back to light
    await page360.evaluate(() => {
      document.documentElement.setAttribute('data-scheme', 'light');
    });

    // 3. Stacking overlap moments
    console.log('Capturing mobile stacking overlap moments...');
    // Overlap: Card 1 over Hero
    await page360.evaluate(() => {
      const card1 = document.querySelector('.stack-card');
      if (card1) card1.scrollIntoView({ behavior: 'instant', block: 'start' });
      window.scrollBy(0, 80);
    });
    await new Promise(r => setTimeout(r, 250));
    let p = path.join(QA_OUT_DIR, 'mobile_overlap_card1_over_hero.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_overlap_card1_over_hero.png');

    // Overlap: Card 2 over Card 1
    await page360.evaluate(() => {
      const cards = document.querySelectorAll('.stack-card');
      if (cards.length > 1) {
        cards[1].scrollIntoView({ behavior: 'instant', block: 'start' });
        window.scrollBy(0, 80);
      }
    });
    await new Promise(r => setTimeout(r, 250));
    p = path.join(QA_OUT_DIR, 'mobile_overlap_card2_over_card1.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_overlap_card2_over_card1.png');

    // Overlap: Card 3 over Card 2
    await page360.evaluate(() => {
      const cards = document.querySelectorAll('.stack-card');
      if (cards.length > 2) {
        cards[2].scrollIntoView({ behavior: 'instant', block: 'start' });
        window.scrollBy(0, 80);
      }
    });
    await new Promise(r => setTimeout(r, 250));
    p = path.join(QA_OUT_DIR, 'mobile_overlap_card3_over_card2.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_overlap_card3_over_card2.png');

    // 4. Process Tree Growth Stages on Mobile
    console.log('Capturing Process Tree progressive growth stages on mobile...');
    const processTop = await page360.evaluate(() => {
      const proc = document.getElementById('process');
      return proc ? proc.offsetTop : 0;
    });

    // Stage 1: Entrance / seedling
    await page360.evaluate(top => window.scrollTo(0, top + 50), processTop);
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'mobile_process_stage1_seedling.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_process_stage1_seedling.png');

    // Stage 2: Mid-growth
    await page360.evaluate(top => window.scrollTo(0, top + 500), processTop);
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'mobile_process_stage2_midgrowth.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_process_stage2_midgrowth.png');

    // Stage 3: Full canopy
    await page360.evaluate(top => window.scrollTo(0, top + 1100), processTop);
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'mobile_process_stage3_canopy.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_process_stage3_canopy.png');

    // 5. Finale Zoom Sequence
    console.log('Capturing Finale Zoom Sequence...');
    const finTop = await page360.evaluate(() => {
      const fin = document.querySelector('[data-sec="finale"]');
      return fin ? fin.offsetTop : 0;
    });

    // Zoom start: top of finale
    await page360.evaluate(top => window.scrollTo(0, top), finTop);
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'mobile_finale_zoom_start.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_finale_zoom_start.png');

    // Zoom mid: 150px down
    await page360.evaluate(top => window.scrollTo(0, top + 150), finTop);
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'mobile_finale_zoom_mid.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_finale_zoom_mid.png');

    // Zoom docked: 300px down (docked into footer)
    await page360.evaluate(top => window.scrollTo(0, top + 350), finTop);
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'mobile_finale_zoom_docked.png');
    await page360.screenshot({ path: p });
    saveScreenshot(p, 'mobile_finale_zoom_docked.png');

    // 6. Check DOM & CSS properties on mobile cards
    const cardStyles = await page360.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.stack-card'));
      return cards.map(c => {
        const comp = window.getComputedStyle(c);
        return {
          id: c.id,
          position: comp.position,
          top: comp.top,
          borderRadius: comp.borderRadius,
          overflow: comp.overflow,
          contain: comp.contain,
          isolation: comp.isolation,
          boxShadow: comp.boxShadow,
          willChange: comp.willChange
        };
      });
    });

    await page360.close();

    // 7. Verify ?stack=flat mode
    console.log('Verifying ?stack=flat mode...');
    const pageFlat = await browser.newPage();
    await pageFlat.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true });
    await pageFlat.goto('http://localhost:5199?stack=flat', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const flatStyles = await pageFlat.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.stack-card'));
      return cards.map(c => {
        const comp = window.getComputedStyle(c);
        return {
          id: c.id,
          position: comp.position,
          top: comp.top,
          transform: comp.transform
        };
      });
    });
    await pageFlat.close();

    // 8. Desktop 1440x900 Preservation
    console.log('Verifying Desktop 1440x900 preservation...');
    const pageDesk = await browser.newPage();
    await pageDesk.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await pageDesk.goto('http://localhost:5199', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 800));

    const desktopChecks = await pageDesk.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.stack-card'));
      const stickyCount = cards.filter(c => window.getComputedStyle(c).position === 'sticky').length;

      const treeStick = document.querySelector('.ovs-tree-stick');
      const treeStickComp = treeStick ? window.getComputedStyle(treeStick) : null;

      const pricing = document.getElementById('pricing');
      const plansContainer = pricing ? pricing.querySelector('.ovs-plans') : null;
      const plansComp = plansContainer ? window.getComputedStyle(plansContainer) : null;

      return {
        totalStackCards: cards.length,
        desktopStickyCardsCount: stickyCount,
        treeStickyPosition: treeStickComp ? treeStickComp.position : 'none',
        pricingGridTemplateColumns: plansComp ? plansComp.gridTemplateColumns : 'none'
      };
    });

    p = path.join(QA_OUT_DIR, 'desktop_1440x900_stacking.png');
    await pageDesk.screenshot({ path: p });
    saveScreenshot(p, 'desktop_1440x900_stacking.png');

    // Scroll to tree section on desktop
    await pageDesk.evaluate(() => {
      const proc = document.getElementById('process');
      if (proc) proc.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'desktop_1440x900_tree_pinned.png');
    await pageDesk.screenshot({ path: p });
    saveScreenshot(p, 'desktop_1440x900_tree_pinned.png');

    // Scroll to pricing on desktop
    await pageDesk.evaluate(() => {
      const prc = document.getElementById('pricing');
      if (prc) prc.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    await new Promise(r => setTimeout(r, 300));
    p = path.join(QA_OUT_DIR, 'desktop_1440x900_pricing_3col.png');
    await pageDesk.screenshot({ path: p });
    saveScreenshot(p, 'desktop_1440x900_pricing_3col.png');

    await pageDesk.close();

    const finalReport = {
      gapAuditResults,
      mobileCardStyles: cardStyles.slice(0, 5),
      flatStyles: flatStyles.slice(0, 5),
      desktopChecks
    };

    console.log('=== FINAL_VERIFICATION_JSON_START ===');
    console.log(JSON.stringify(finalReport, null, 2));
    console.log('=== FINAL_VERIFICATION_JSON_END ===');

  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch(console.error);

