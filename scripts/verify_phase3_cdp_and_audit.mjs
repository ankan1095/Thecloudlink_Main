import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_OUT_DIR = 'qa/post_fix_verification';

if (!fs.existsSync(QA_OUT_DIR)) {
  fs.mkdirSync(QA_OUT_DIR, { recursive: true });
}

async function measurePostFixLayers(page, width, height, client) {
  let currentLayers = [];
  client.on('LayerTree.layerTreeDidChange', (event) => {
    if (event.layers) {
      currentLayers = event.layers;
    }
  });

  const bounds = await page.evaluate(() => {
    const privacy = document.getElementById('privacy');
    const written = document.getElementById('written-agreement');
    const docH = document.documentElement.scrollHeight;
    return {
      privacyTop: privacy ? privacy.offsetTop : 0,
      writtenBottom: written ? (written.offsetTop + written.offsetHeight) : 0,
      totalHeight: docH
    };
  });

  const startY = Math.max(0, bounds.privacyTop - 200);
  const endY = Math.min(bounds.totalHeight, bounds.writtenBottom + 400);
  const step = 200;

  let maxLayerCount = 0;
  let maxSurfaceArea = 0;

  for (let y = startY; y <= endY; y += step) {
    await page.evaluate((targetY) => window.scrollTo(0, targetY), y);
    await new Promise(r => setTimeout(r, 60));

    const layerCount = currentLayers.length;
    let totalArea = 0;
    for (const l of currentLayers) {
      totalArea += (l.width || 0) * (l.height || 0);
    }

    if (layerCount > maxLayerCount) maxLayerCount = layerCount;
    if (totalArea > maxSurfaceArea) maxSurfaceArea = totalArea;
  }

  const p1DomElements = await page.evaluate(() => {
    const ids = ['privacy', 'process', 'project-confirmation', 'predev-kickoff', 'written-agreement'];
    return ids.map(id => {
      const el = document.getElementById(id);
      if (!el) return { id, missing: true };
      const comp = window.getComputedStyle(el);
      return {
        id,
        tagName: el.tagName,
        position: comp.position,
        zIndex: comp.zIndex,
        top: comp.top,
        borderRadius: comp.borderRadius,
        overflow: comp.overflow,
        backdropFilter: comp.backdropFilter || comp.webkitBackdropFilter || 'none',
        willChange: comp.willChange,
        contain: comp.contain,
        isolation: comp.isolation,
        transform: comp.transform,
        width: el.offsetWidth,
        height: el.offsetHeight
      };
    });
  });

  return {
    viewport: `${width}x${height}`,
    bounds,
    maxLayerCount,
    maxSurfaceArea,
    viewportArea: width * height,
    maxOverheadRatio: (maxSurfaceArea / (width * height)).toFixed(2),
    p1DomElements
  };
}

async function runStepScrollAudit(page, width, height, dpr) {
  return await page.evaluate(async (w, h) => {
    const totalH = document.documentElement.scrollHeight;
    const errors = [];
    const stepSize = 250;

    for (let y = 0; y <= totalH; y += stepSize) {
      window.scrollTo(0, y);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      // Check for content in viewport
      const elements = document.elementsFromPoint(w / 2, h / 2);
      const visibleTexts = elements.map(el => (el.innerText || '').trim()).filter(Boolean);
      if (visibleTexts.length === 0) {
        // Double check with another point
        const elements2 = document.elementsFromPoint(w / 4, h / 4);
        if (elements2.length === 0) {
          errors.push({ type: 'BLANK_VIEWPORT', scrollY: y });
        }
      }
    }

    // Reverse scroll check
    for (let y = totalH; y >= 0; y -= stepSize * 2) {
      window.scrollTo(0, y);
      await new Promise(r => requestAnimationFrame(r));
    }
    window.scrollTo(0, 0);

    // Stepper presence check
    const stepCount = document.querySelectorAll('.ovs-step').length;
    const ringStepCount = document.querySelectorAll('[aria-label*="Jump to methodology step"]').length;

    return {
      totalScrollHeight: totalH,
      stepsAudited: Math.floor(totalH / stepSize),
      blankErrors: errors,
      processStepsCount: stepCount,
      ringStepsCount: ringStepCount
    };
  }, width, height);
}

async function captureEvidenceScreenshots(page, prefix) {
  const targets = [
    { name: 'p3_about_leadership', selector: '#about' },
    { name: 'p4_craft_services', selector: '#craft' },
    { name: 'p5_tech_selection', selector: '#technology-selection' },
    { name: 'p2_process_tree', selector: '#process' },
    { name: 'p1_privacy_card', selector: '#privacy' },
    { name: 'p1_project_confirmation', selector: '#project-confirmation' },
    { name: 'p1_written_agreement', selector: '#written-agreement' }
  ];

  for (const t of targets) {
    const el = await page.$(t.selector);
    if (el) {
      await page.evaluate(sel => {
        const target = document.querySelector(sel);
        if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
      }, t.selector);
      await new Promise(r => setTimeout(r, 200));

      const filename = `${prefix}_${t.name}.png`;
      const outPath = path.join(QA_OUT_DIR, filename);
      const artPath = path.join(ARTIFACT_DIR, filename);
      await page.screenshot({ path: outPath });
      fs.copyFileSync(outPath, artPath);
    }
  }
}

async function verifyDesktopPreservation(serverPort) {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:${serverPort}`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const desktopChecks = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.stack-card'));
    const stickyCount = cards.filter(c => window.getComputedStyle(c).position === 'sticky').length;

    const processEl = document.getElementById('process');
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

  // Desktop screenshot
  const deskFile = 'desktop_1440x900_verified.png';
  await page.screenshot({ path: path.join(QA_OUT_DIR, deskFile) });
  fs.copyFileSync(path.join(QA_OUT_DIR, deskFile), path.join(ARTIFACT_DIR, deskFile));

  await browser.close();
  return desktopChecks;
}

async function main() {
  const server = await createServer({
    server: { port: 5198, watch: { ignored: ['**/*'] }, hmr: false }
  });
  await server.listen();
  console.log('Test Vite server running on port 5198');

  try {
    const browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu-sandbox']
    });

    // 1. Mobile 360x800@2x
    const page360 = await browser.newPage();
    await page360.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true });
    const client360 = await page360.target().createCDPSession();
    await client360.send('LayerTree.enable');
    await page360.goto('http://localhost:5198', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    console.log('Measuring post-fix CDP layers on 360x800...');
    const postFix360 = await measurePostFixLayers(page360, 360, 800, client360);
    console.log('Running step scroll audit on 360x800...');
    const audit360 = await runStepScrollAudit(page360, 360, 800, 2);
    console.log('Capturing mobile evidence screenshots...');
    await captureEvidenceScreenshots(page360, 'mobile_360');
    await page360.close();

    // 2. Mobile 390x844@2x
    const page390 = await browser.newPage();
    await page390.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true });
    const client390 = await page390.target().createCDPSession();
    await client390.send('LayerTree.enable');
    await page390.goto('http://localhost:5198', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const postFix390 = await measurePostFixLayers(page390, 390, 844, client390);
    const audit390 = await runStepScrollAudit(page390, 390, 844, 2);
    await page390.close();

    // 3. Mobile 412x915@2x
    const page412 = await browser.newPage();
    await page412.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true });
    const client412 = await page412.target().createCDPSession();
    await client412.send('LayerTree.enable');
    await page412.goto('http://localhost:5198', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const postFix412 = await measurePostFixLayers(page412, 412, 915, client412);
    const audit412 = await runStepScrollAudit(page412, 412, 915, 2);
    await page412.close();

    await browser.close();

    // 4. Desktop 1440x900 Preservation
    console.log('Verifying Desktop 1440x900 preservation...');
    const desktopResults = await verifyDesktopPreservation(5198);

    const reportData = {
      cdpComparison: {
        v360: {
          baseline: { maxSurfaceArea: 6403320, overheadRatio: '22.23', maxLayerCount: 4 },
          postFix: { maxSurfaceArea: postFix360.maxSurfaceArea, overheadRatio: postFix360.maxOverheadRatio, maxLayerCount: postFix360.maxLayerCount }
        },
        v390: {
          baseline: { maxSurfaceArea: 6235740, overheadRatio: '18.94', maxLayerCount: 4 },
          postFix: { maxSurfaceArea: postFix390.maxSurfaceArea, overheadRatio: postFix390.maxOverheadRatio, maxLayerCount: postFix390.maxLayerCount }
        },
        v412: {
          postFix: { maxSurfaceArea: postFix412.maxSurfaceArea, overheadRatio: postFix412.maxOverheadRatio, maxLayerCount: postFix412.maxLayerCount }
        }
      },
      p1DomPropertiesPostFix: postFix360.p1DomElements,
      audit360,
      audit390,
      audit412,
      desktopResults
    };

    console.log('PHASE3_REPORT_START');
    console.log(JSON.stringify(reportData, null, 2));
    console.log('PHASE3_REPORT_END');

  } finally {
    await server.close();
  }
}

main().catch(console.error);

