import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/final_fix_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function main() {
  const server = await createServer({
    server: { port: 5192, hmr: false }
  });
  await server.listen();
  console.log('Test server running on port 5192');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  try {
    // -------------------------------------------------------------
    // TEST 1: FIX A - Process Ring in Day Mode & Dark Mode
    // -------------------------------------------------------------
    console.log('=== TEST 1: Process Ring Theme Verification ===');
    const pageRing = await browser.newPage();
    // Simulate system prefers-color-scheme: dark (real Android phone scenario)
    await pageRing.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
    await pageRing.setViewport({ width: 390, height: 844, isMobile: true });
    await pageRing.goto('http://localhost:5192', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    // Force Day Mode (data-scheme="light")
    await pageRing.evaluate(() => {
      document.documentElement.setAttribute('data-scheme', 'light');
      document.documentElement.classList.remove('dark');
      const root = document.querySelector('.ovs-root');
      if (root) root.setAttribute('data-scheme', 'light');
      const proc = document.getElementById('methodology');
      if (proc) proc.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await new Promise(r => setTimeout(r, 400));

    const dayRingStyles = await pageRing.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.process-ring-card'));
      return cards.map((c, i) => {
        const comp = window.getComputedStyle(c);
        const h3 = c.querySelector('h3');
        const p = c.querySelector('p:not(.process-ring-tagline)');
        return {
          cardIndex: i,
          bg: comp.backgroundColor,
          color: comp.color,
          borderColor: comp.borderColor,
          h3Color: h3 ? window.getComputedStyle(h3).color : null,
          pColor: p ? window.getComputedStyle(p).color : null
        };
      });
    });

    let p = path.join(QA_DIR, 'fix_a_process_ring_day_390.png');
    await pageRing.screenshot({ path: p });
    saveArt(p, 'fix_a_process_ring_day_390.png');

    // Switch to Dark Mode
    await pageRing.evaluate(() => {
      document.documentElement.setAttribute('data-scheme', 'dark');
      document.documentElement.classList.add('dark');
      const root = document.querySelector('.ovs-root');
      if (root) root.setAttribute('data-scheme', 'dark');
    });
    await new Promise(r => setTimeout(r, 400));

    const darkRingStyles = await pageRing.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.process-ring-card'));
      return cards.map((c, i) => {
        const comp = window.getComputedStyle(c);
        const h3 = c.querySelector('h3');
        const p = c.querySelector('p:not(.process-ring-tagline)');
        return {
          cardIndex: i,
          bg: comp.backgroundColor,
          color: comp.color,
          borderColor: comp.borderColor,
          h3Color: h3 ? window.getComputedStyle(h3).color : null,
          pColor: p ? window.getComputedStyle(p).color : null
        };
      });
    });

    p = path.join(QA_DIR, 'fix_a_process_ring_dark_390.png');
    await pageRing.screenshot({ path: p });
    saveArt(p, 'fix_a_process_ring_dark_390.png');

    await pageRing.close();

    // -------------------------------------------------------------
    // TEST 2: FIX B - Finale Zoom Sequence (10+ Scroll Positions)
    // -------------------------------------------------------------
    console.log('=== TEST 2: Finale Zoom-in -> Zoom-out Sequence ===');
    const pageFin = await browser.newPage();
    await pageFin.setViewport({ width: 390, height: 844, isMobile: true });
    await pageFin.goto('http://localhost:5192', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const finMetrics = await pageFin.evaluate(() => {
      const fin = document.querySelector('[data-sec="finale"]');
      const stage = fin ? fin.querySelector('.ovs-fin-stage') : null;
      const rect = fin ? fin.getBoundingClientRect() : null;
      const absTop = rect ? rect.top + window.scrollY : 0;
      return {
        finTop: absTop,
        finHeight: fin ? fin.offsetHeight : 0,
        stageHeight: stage ? stage.offsetHeight : 0,
        stagePosition: stage ? window.getComputedStyle(stage).position : null
      };
    });

    const finStart = finMetrics.finTop - 200;
    const finEnd = finMetrics.finTop + finMetrics.finHeight;
    const scrollStep = (finEnd - finStart) / 10;
    const forwardPositions = [];

    for (let i = 0; i <= 10; i++) {
      const y = Math.round(finStart + i * scrollStep);
      await pageFin.evaluate(targetY => window.scrollTo(0, targetY), y);
      await new Promise(r => setTimeout(r, 120));

      const sample = await pageFin.evaluate((currY) => {
        const zoom = document.querySelector('[data-sec="finale"] .ovs-zoom');
        const copy = document.querySelector('[data-sec="finale"] .ovs-fin-copy');
        const win = document.querySelector('[data-sec="finale"] .ovs-fin-card');
        return {
          scrollY: currY,
          zoomTransform: zoom ? window.getComputedStyle(zoom).transform : null,
          zoomStyleTransform: zoom ? zoom.style.transform : null,
          copyOpacity: copy ? window.getComputedStyle(copy).opacity : null,
          copyVisibility: copy ? window.getComputedStyle(copy).visibility : null,
          copyTransform: copy ? window.getComputedStyle(copy).transform : null,
          windowClip: win ? window.getComputedStyle(win).clipPath : null
        };
      }, y);

      forwardPositions.push(sample);

      // Capture key visual milestones
      if (i === 1) {
        p = path.join(QA_DIR, 'fix_b_finale_1_start.png');
        await pageFin.screenshot({ path: p });
        saveArt(p, 'fix_b_finale_1_start.png');
      } else if (i === 4) {
        p = path.join(QA_DIR, 'fix_b_finale_2_mid_zoomin.png');
        await pageFin.screenshot({ path: p });
        saveArt(p, 'fix_b_finale_2_mid_zoomin.png');
      } else if (i === 6) {
        p = path.join(QA_DIR, 'fix_b_finale_3_peak_sky.png');
        await pageFin.screenshot({ path: p });
        saveArt(p, 'fix_b_finale_3_peak_sky.png');
      } else if (i === 8) {
        p = path.join(QA_DIR, 'fix_b_finale_4_mid_zoomout.png');
        await pageFin.screenshot({ path: p });
        saveArt(p, 'fix_b_finale_4_mid_zoomout.png');
      } else if (i === 10) {
        p = path.join(QA_DIR, 'fix_b_finale_5_docked_canopy.png');
        await pageFin.screenshot({ path: p });
        saveArt(p, 'fix_b_finale_5_docked_canopy.png');
      }
    }

    // Reverse positions test
    const reversePositions = [];
    for (let i = 10; i >= 0; i -= 2) {
      const y = Math.round(finStart + i * scrollStep);
      await pageFin.evaluate(targetY => window.scrollTo(0, targetY), y);
      await new Promise(r => setTimeout(r, 100));

      const sample = await pageFin.evaluate((currY) => {
        const zoom = document.querySelector('[data-sec="finale"] .ovs-zoom');
        return {
          scrollY: currY,
          zoomTransform: zoom ? window.getComputedStyle(zoom).transform : null,
          zoomStyleTransform: zoom ? zoom.style.transform : null
        };
      }, y);
      reversePositions.push(sample);
    }

    await pageFin.close();

    // -------------------------------------------------------------
    // TEST 3: Tree Sticky Pinning on Mobile
    // -------------------------------------------------------------
    console.log('=== TEST 3: Process Tree Mobile Sticky Pinning ===');
    const pageTree = await browser.newPage();
    await pageTree.setViewport({ width: 360, height: 800, isMobile: true });
    await pageTree.goto('http://localhost:5192', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const procTop = await pageTree.evaluate(() => {
      const p = document.getElementById('process');
      return p ? p.offsetTop : 0;
    });

    // Scroll to middle of steps
    await pageTree.evaluate((top) => window.scrollTo(0, top + 600), procTop);
    await new Promise(r => setTimeout(r, 300));

    const treeCheck = await pageTree.evaluate(() => {
      const treeCol = document.querySelector('.ovs-tree-col');
      const comp = treeCol ? window.getComputedStyle(treeCol) : null;
      const rect = treeCol ? treeCol.getBoundingClientRect() : null;
      return {
        position: comp ? comp.position : null,
        top: comp ? comp.top : null,
        zIndex: comp ? comp.zIndex : null,
        rectTop: rect ? rect.top : null,
        rectHeight: rect ? rect.height : null,
        isPinnedUnderNav: rect && rect.top >= 50 && rect.top <= 80
      };
    });

    p = path.join(QA_DIR, 'fix_c_tree_pinned_mobile_360.png');
    await pageTree.screenshot({ path: p });
    saveArt(p, 'fix_c_tree_pinned_mobile_360.png');

    await pageTree.close();

    // -------------------------------------------------------------
    // TEST 4: WhatsApp Button Bouncing Verification
    // -------------------------------------------------------------
    console.log('=== TEST 4: WhatsApp Button Bouncing Verification ===');
    const pageWa = await browser.newPage();
    await pageWa.setViewport({ width: 390, height: 844, isMobile: true });
    await pageWa.goto('http://localhost:5192', { waitUntil: 'networkidle2' });
    // Scroll to bottom (footer) where WA is visible
    await pageWa.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await new Promise(r => setTimeout(r, 600));

    const waCheck = await pageWa.evaluate(() => {
      const btn = document.querySelector('.ovs-whatsapp-float');
      const comp = btn ? window.getComputedStyle(btn) : null;
      return {
        className: btn ? btn.className : null,
        animationName: comp ? comp.animationName : null,
        animationDuration: comp ? comp.animationDuration : null,
        display: comp ? comp.display : null,
        opacity: comp ? comp.opacity : null
      };
    });

    p = path.join(QA_DIR, 'fix_d_whatsapp_bouncing_footer.png');
    await pageWa.screenshot({ path: p });
    saveArt(p, 'fix_d_whatsapp_bouncing_footer.png');

    await pageWa.close();

    // -------------------------------------------------------------
    // TEST 5: Desktop 1440x900 Preservation
    // -------------------------------------------------------------
    console.log('=== TEST 5: Desktop 1440x900 Preservation ===');
    const pageDesk = await browser.newPage();
    await pageDesk.setViewport({ width: 1440, height: 900 });
    await pageDesk.goto('http://localhost:5192', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const deskCheck = await pageDesk.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.stack-card'));
      const stickyCount = cards.filter(c => window.getComputedStyle(c).position === 'sticky').length;
      const plans = document.querySelector('.ovs-plans');
      return {
        totalStackCards: cards.length,
        desktopStickyCardsCount: stickyCount,
        pricingGrid: plans ? window.getComputedStyle(plans).gridTemplateColumns : null
      };
    });

    p = path.join(QA_DIR, 'desktop_1440_preservation_final.png');
    await pageDesk.screenshot({ path: p });
    saveArt(p, 'desktop_1440_preservation_final.png');

    await pageDesk.close();

    const output = {
      dayRingStyles: dayRingStyles.slice(0, 2),
      darkRingStyles: darkRingStyles.slice(0, 2),
      finMetrics,
      forwardPositions,
      reversePositions,
      treeCheck,
      waCheck,
      deskCheck
    };

    console.log('=== VERIFICATION_DATA_START ===');
    console.log(JSON.stringify(output, null, 2));
    console.log('=== VERIFICATION_DATA_END ===');

  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch(console.error);
