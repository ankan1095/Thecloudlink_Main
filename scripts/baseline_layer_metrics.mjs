import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function measureViewport(serverPort, width, height, dpr = 2) {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: dpr, isMobile: true });

  const client = await page.target().createCDPSession();
  await client.send('LayerTree.enable');

  let currentLayers = [];
  client.on('LayerTree.layerTreeDidChange', (event) => {
    if (event.layers) {
      currentLayers = event.layers;
    }
  });

  await page.goto(`http://localhost:${serverPort}`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  // Find scroll range of P1 region: from #privacy to #written-agreement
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

  // Step scroll through P1 region
  const startY = Math.max(0, bounds.privacyTop - 200);
  const endY = Math.min(bounds.totalHeight, bounds.writtenBottom + 400);
  const step = 200;

  let maxLayerCount = 0;
  let maxSurfaceArea = 0;
  let allPromotedNodes = new Set();
  const samples = [];

  for (let y = startY; y <= endY; y += step) {
    await page.evaluate((targetY) => window.scrollTo(0, targetY), y);
    await new Promise(r => setTimeout(r, 80));

    // Get current layer tree details via CDP
    try {
      // In CDP, LayerTree.layerPainted or reading currentLayers gives layer info
      const layerCount = currentLayers.length;
      let totalArea = 0;
      for (const l of currentLayers) {
        totalArea += (l.width || 0) * (l.height || 0);
        if (l.backendNodeId) {
          allPromotedNodes.add(l.backendNodeId);
        }
      }

      if (layerCount > maxLayerCount) maxLayerCount = layerCount;
      if (totalArea > maxSurfaceArea) maxSurfaceArea = totalArea;

      samples.push({
        y,
        layerCount,
        totalArea,
        viewportArea: width * height,
        overheadRatio: (totalArea / (width * height)).toFixed(2)
      });
    } catch (e) {
      // ignore
    }
  }

  // Also inspect DOM elements in P1 region directly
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

  await browser.close();

  return {
    viewport: `${width}x${height}@${dpr}x`,
    bounds,
    maxLayerCount,
    maxSurfaceArea,
    viewportArea: width * height,
    maxOverheadRatio: (maxSurfaceArea / (width * height)).toFixed(2),
    sampleCount: samples.length,
    p1DomElements
  };
}

async function run() {
  const server = await createServer({
    server: { port: 5199, watch: { ignored: ['**/*'] }, hmr: false }
  });
  await server.listen();
  console.log('Vite server running on port 5199');

  try {
    const v1 = await measureViewport(5199, 360, 800, 2);
    const v2 = await measureViewport(5199, 390, 844, 2);
    const v3 = await measureViewport(5199, 412, 915, 2);

    console.log('BASELINE_METRICS_START');
    console.log(JSON.stringify({ v1, v2, v3 }, null, 2));
    console.log('BASELINE_METRICS_END');
  } finally {
    await server.close();
  }
}

run().catch(console.error);

