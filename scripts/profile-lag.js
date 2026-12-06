import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function profileStretch() {
  const { url, close: closeServer } = await startStaticServer();
  const tempProfileDir = path.join(os.tmpdir(), 'pup_trace_' + Date.now() + '_' + Math.random().toString(36).slice(2));

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    userDataDir: tempProfileDir,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-gpu-rasterization',
      '--enable-zero-copy'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

  const client = await page.target().createCDPSession();
  await client.send('Emulation.setCPUThrottlingRate', { rate: 6 });

  await page.goto(url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  console.log('Starting trace on stretch: hero -> About -> Core Areas -> End-to-End...');
  await client.send('Tracing.start', {
    traceConfig: {
      includedCategories: [
        'devtools.timeline',
        'disabled-by-default-devtools.timeline',
        'blink.user_timing',
        'v8.execute'
      ]
    }
  });

  // Scroll through hero -> About -> Core Areas -> End-to-End
  // Find End-to-End scroll target
  const targetY = await page.evaluate(() => {
    const el = document.querySelector('#services');
    return el ? el.offsetTop + 1200 : 3500;
  });

  let currentY = 0;
  while (currentY < targetY) {
    currentY += 45;
    await page.evaluate((y) => window.scrollTo(0, y), currentY);
    await new Promise(r => setTimeout(r, 16));
  }

  // Collect trace chunks
  let traceEvents = [];
  client.on('Tracing.dataCollected', (data) => {
    traceEvents.push(...data.value);
  });

  const tracePromise = new Promise(resolve => client.once('Tracing.tracingComplete', resolve));
  await client.send('Tracing.end');
  await tracePromise;

  await browser.close();
  await closeServer();
  try { fs.rmSync(tempProfileDir, { recursive: true, force: true }); } catch (_) {}

  console.log(`Trace collected: ${traceEvents.length} events.`);

  // Analyze events
  let layoutDuration = 0;
  let layoutCount = 0;
  let styleDuration = 0;
  let styleCount = 0;
  let paintDuration = 0;
  let paintCount = 0;
  let rasterDuration = 0;
  let rasterCount = 0;
  let compositeDuration = 0;
  let jsDuration = 0;
  const longTasks = [];
  const topFunctions = {};

  for (const ev of traceEvents) {
    const dur = (ev.dur || 0) / 1000; // ms
    if (ev.name === 'Layout') {
      layoutDuration += dur;
      layoutCount++;
    } else if (ev.name === 'UpdateLayoutTree') {
      styleDuration += dur;
      styleCount++;
    } else if (ev.name === 'Paint') {
      paintDuration += dur;
      paintCount++;
    } else if (ev.name === 'RasterTask' || ev.name === 'Rasterize') {
      rasterDuration += dur;
      rasterCount++;
    } else if (ev.name === 'CompositeLayers') {
      compositeDuration += dur;
    } else if (ev.name === 'FunctionCall' || ev.name === 'EvaluateScript') {
      jsDuration += dur;
      if (ev.args && ev.args.data) {
        const fn = ev.args.data.functionName || ev.args.data.url || 'anonymous';
        topFunctions[fn] = (topFunctions[fn] || 0) + dur;
      }
    }
    if (dur > 33.3) {
      longTasks.push({ name: ev.name, dur: Math.round(dur), cat: ev.cat });
    }
  }

  // Also query DOM inspection on that stretch for layer size, 3D transforms, and SVG
  const inspectData = await (async () => {
    const { url: url2, close: close2 } = await startStaticServer();
    const temp2 = path.join(os.tmpdir(), 'pup_trace_dom_' + Date.now());
    const b2 = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      userDataDir: temp2,
      args: ['--no-sandbox']
    });
    const p2 = await b2.newPage();
    await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 3 });
    await p2.goto(url2, { waitUntil: 'networkidle2' });

    const domInfo = await p2.evaluate(() => {
      // 1. Hero scale layer
      const heroCanopy = document.querySelector('.ovs-stage') || document.querySelector('.ovs-hero img');
      const heroImg = document.querySelector('.ovs-hero img');
      const heroRect = heroImg ? heroImg.getBoundingClientRect() : null;

      // 2. Core Areas fan / books
      const coreAreas = document.querySelector('#craft') || document.querySelector('.flagship-books-container');
      const books3DElements = coreAreas ? coreAreas.querySelectorAll('[style*="transform"], [style*="perspective"]') : [];

      // 3. Scroll handlers & resize reads
      const gsapScrollTriggers = window.ScrollTrigger ? window.ScrollTrigger.getAll().length : 0;

      // 4. Parallax layers in Core Areas
      const parallaxLayers = coreAreas ? coreAreas.querySelectorAll('[style*="translateX"], [style*="translateY"]') : [];

      return {
        heroImgNatural: heroImg ? `${heroImg.naturalWidth}x${heroImg.naturalHeight}` : 'none',
        heroImgCurrent: heroRect ? `${Math.round(heroRect.width)}x${Math.round(heroRect.height)}` : 'none',
        coreAreas3DCount: books3DElements.length,
        coreAreasParallaxCount: parallaxLayers.length,
        scrollTriggersCount: gsapScrollTriggers
      };
    });

    await b2.close();
    await close2();
    try { fs.rmSync(temp2, { recursive: true, force: true }); } catch (_) {}
    return domInfo;
  })();

  const report = {
    totalEvents: traceEvents.length,
    timings: {
      recalculateStyle: `${styleDuration.toFixed(1)}ms (${styleCount} calls)`,
      layout: `${layoutDuration.toFixed(1)}ms (${layoutCount} calls)`,
      paint: `${paintDuration.toFixed(1)}ms (${paintCount} calls)`,
      raster: `${rasterDuration.toFixed(1)}ms (${rasterCount} calls)`,
      compositeLayers: `${compositeDuration.toFixed(1)}ms`,
      jsExecution: `${jsDuration.toFixed(1)}ms`
    },
    longTasksOver33msCount: longTasks.length,
    longTasksSample: longTasks.slice(0, 8),
    topJsFunctions: Object.entries(topFunctions).sort((a,b) => b[1] - a[1]).slice(0, 6).map(([k,v]) => `${k}: ${v.toFixed(1)}ms`),
    domInfo: inspectData
  };

  console.log('\n=== CHROME TRACE PROFILE ANALYSIS ===');
  console.log(JSON.stringify(report, null, 2));

  fs.writeFileSync(path.join(rootDir, 'qa', 'trace-summary.json'), JSON.stringify(report, null, 2));
}

profileStretch().catch(console.error);

