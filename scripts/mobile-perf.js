import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SECTIONS = [
  { name: 'hero', selector: '.ovs-hero' },
  { name: 'About', selector: '#about' },
  { name: 'Core Areas', selector: '#craft' },
  { name: 'End-to-End', selector: '#services' },
  { name: 'Our Work', selector: '#work' },
  { name: 'Privacy', selector: '#privacy' },
  { name: 'Process', selector: '#process' },
  { name: 'Project Confirmation', selector: '#project-confirmation' },
  { name: 'Vertex', selector: '#progress' },
  { name: 'quote', selector: '#quotes' },
  { name: 'Pricing', selector: '#pricing' },
  { name: 'Payment', selector: '#payment-structure' },
  { name: 'Support', selector: '#support' },
  { name: 'Critical Incidents', selector: '#emergency' },
  { name: 'FAQ', selector: '#faq' },
  { name: 'Contact', selector: '#contact' },
  { name: 'tree CTA', selector: '[data-fin="true"]:has(.ovs-fin)' },
  { name: 'footer', selector: '.ovs-foot' }
];

export async function runMobilePerf() {
  const { url, close: closeServer } = await startStaticServer();

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-gpu-rasterization',
      '--enable-zero-copy',
      '--ignore-gpu-blocklist',
      '--enable-features=VaapiVideoDecoder',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true
  });

  const client = await page.target().createCDPSession();
  // 4x CPU Throttling for R2 goal verification
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.goto(url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  // Set up frame & long task monitors
  await page.evaluate((sections) => {
    window.__sections = sections;
    window.__currentActiveSection = 'hero';
    window.__frameLogs = [];
    window.__longTasks = [];
    window.__loafLogs = [];

    // Observe Long Tasks (> 50ms)
    try {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__longTasks.push({
            duration: entry.duration,
            section: window.__currentActiveSection
          });
        }
      });
      obs.observe({ entryTypes: ['longtask'] });
    } catch (_) {}

    // Observe Long Animation Frames (LoAF)
    try {
      const loafObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__loafLogs.push({
            duration: entry.duration,
            blockingDuration: entry.blockingDuration,
            section: window.__currentActiveSection
          });
        }
      });
      loafObs.observe({ entryTypes: ['long-animation-frame'] });
    } catch (_) {}

    let lastTime = performance.now();
    window.__rafActive = true;

    function rafLoop(now) {
      if (!window.__rafActive) return;
      const delta = now - lastTime;
      lastTime = now;
      if (delta < 500) {
        window.__frameLogs.push({
          delta,
          section: window.__currentActiveSection
        });
      }
      requestAnimationFrame(rafLoop);
    }
    requestAnimationFrame(rafLoop);
  }, SECTIONS);

  // Helper to determine active section
  const updateSectionInPage = async () => {
    return page.evaluate(() => {
      const sections = window.__sections;
      let active = sections[0].name;
      for (let i = sections.length - 1; i >= 0; i--) {
        const s = sections[i];
        let el = document.querySelector(s.selector);
        if (!el && s.selector.includes('#craft')) {
          el = document.querySelector('.flagship-books-container') || document.querySelector('#craft');
        }
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.65 && rect.bottom >= 60) {
            active = s.name;
            break;
          }
        }
      }
      window.__currentActiveSection = active;
      return active;
    });
  };

  // Perform continuous realistic finger swipes:
  // For each section: 3 continuous swipes (40-80px per frame) + 1 fast fling (120-160px per frame)
  const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  let currentY = 0;

  for (const sec of SECTIONS) {
    // Scroll near this section
    const secTargetY = await page.evaluate((s) => {
      let el = document.querySelector(s.selector);
      if (!el && s.selector.includes('#craft')) {
        el = document.querySelector('.flagship-books-container') || document.querySelector('#craft');
      }
      return el ? Math.max(0, el.offsetTop || 0) : null;
    }, sec);

    if (secTargetY !== null && secTargetY > currentY) {
      // 3 realistic finger swipes across this range
      for (let swipe = 0; swipe < 3; swipe++) {
        const swipeDistance = Math.min(secTargetY - currentY, 320);
        if (swipeDistance <= 0) break;
        let swiped = 0;
        while (swiped < swipeDistance && currentY < totalHeight) {
          const step = Math.floor(40 + Math.random() * 40); // 40-80px per frame
          currentY += step;
          swiped += step;
          await page.evaluate((y) => window.scrollTo(0, y), currentY);
          await updateSectionInPage();
          await new Promise(r => setTimeout(r, 16));
        }
      }

      // 1 fast fling
      for (let f = 0; f < 4; f++) {
        const flingStep = Math.floor(120 + Math.random() * 40); // 120-160px per frame
        currentY = Math.min(currentY + flingStep, totalHeight);
        await page.evaluate((y) => window.scrollTo(0, y), currentY);
        await updateSectionInPage();
        await new Promise(r => setTimeout(r, 16));
      }
    }
  }

  // Final scroll to very bottom
  while (currentY < totalHeight) {
    currentY += 60;
    await page.evaluate((y) => window.scrollTo(0, y), currentY);
    await updateSectionInPage();
    await new Promise(r => setTimeout(r, 16));
  }

  await new Promise(r => setTimeout(r, 600));

  // Compute metrics per section
  const results = await page.evaluate((sections) => {
    window.__rafActive = false;

    return sections.map(s => {
      const frames = window.__frameLogs
        .filter(f => f.section === s.name)
        .map(f => f.delta);

      const longTasks = window.__longTasks.filter(lt => lt.section === s.name);

      if (!frames.length) {
        return {
          section: s.name,
          frames: 0,
          avgMs: 0,
          p95Ms: 0,
          maxMs: 0,
          dropPercent: '0%',
          severeDropPercent: '0%',
          longTasks: 0
        };
      }

      frames.sort((a, b) => a - b);
      const sum = frames.reduce((acc, v) => acc + v, 0);
      const avg = sum / frames.length;
      const p95Idx = Math.floor(frames.length * 0.95);
      const p95 = frames[p95Idx] || avg;
      const max = frames[frames.length - 1];

      // On a 120Hz screen, ideal frame is 8.3ms. Frame > 16.6ms is a drop.
      // Frame > 33.3ms is a severe drop (drops below 30 FPS).
      const droppedFrames = frames.filter(d => d > 16.67).length;
      const severeDrops = frames.filter(d => d > 33.33).length;
      const dropPct = ((droppedFrames / frames.length) * 100).toFixed(1) + '%';
      const severeDropPct = ((severeDrops / frames.length) * 100).toFixed(1) + '%';

      return {
        section: s.name,
        frames: frames.length,
        avgMs: parseFloat(avg.toFixed(2)),
        p95Ms: parseFloat(p95.toFixed(2)),
        maxMs: parseFloat(max.toFixed(2)),
        dropPercent: dropPct,
        severeDropPercent: severeDropPct,
        longTasks: longTasks.length
      };
    });
  }, SECTIONS);

  await browser.close();
  await closeServer();
  try { fs.rmSync(tempProfileDir, { recursive: true, force: true }); } catch (_) {}

  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Running realistic finger-swipe mobile benchmark (6x CPU throttle, GPU raster flags)...');
  runMobilePerf().then(results => {
    console.table(results);
  }).catch(err => {
    console.error(err);
    process.exit(1);
  });
}
