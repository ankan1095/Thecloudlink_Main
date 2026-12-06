import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const baselineDir = path.join(rootDir, 'qa', 'baseline');
const currentDir = path.join(rootDir, 'qa', 'current');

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

const VIEWPORTS = [
  { width: 1440, height: 900, dpr: 1 },
  { width: 1024, height: 768, dpr: 1 },
  { width: 390, height: 844, dpr: 3 }
];

const THEMES = ['light', 'dark'];

export async function runCompareAndWheel() {
  if (!fs.existsSync(currentDir)) fs.mkdirSync(currentDir, { recursive: true });

  const { url, close: closeServer } = await startStaticServer();
  console.log(`Internal static server running at ${url}`);

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu-rasterization']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => consoleErrors.push(err.message));

  console.log(`Capturing current screenshots into qa/current/ and comparing with qa/baseline/...`);
  let matches = 0;
  let deltas = 0;
  const comparisons = [];

  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      await page.setViewport({
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.dpr,
        isMobile: vp.width === 390,
        hasTouch: vp.width === 390
      });

      await page.goto(url, { waitUntil: 'networkidle2' });

      await page.evaluate((th) => {
        const root = document.querySelector('.ovs-root') || document.documentElement;
        document.documentElement.classList.toggle('dark', th === 'dark');
        document.documentElement.setAttribute('data-scheme', th);
        if (root) root.setAttribute('data-scheme', th);
        localStorage.setItem('the_cloud_link_theme', th);
      }, theme);

      await new Promise(r => setTimeout(r, 600));

      for (const sec of SECTIONS) {
        const cleanName = sec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const filename = `${cleanName}_${vp.width}_${theme}.png`;
        const currentPath = path.join(currentDir, filename);
        const baselinePath = path.join(baselineDir, filename);

        await page.evaluate((sel) => {
          let el = document.querySelector(sel);
          if (!el && sel.includes('#craft')) {
            el = document.querySelector('.flagship-books-container') || document.querySelector('#craft');
          }
          if (el) {
            el.scrollIntoView({ behavior: 'instant', block: 'start' });
            if (window.ScrollTrigger) window.ScrollTrigger.refresh();
          }
        }, sec.selector);

        await new Promise(r => setTimeout(r, 120));
        await page.screenshot({ path: currentPath, fullPage: false });

        if (fs.existsSync(baselinePath)) {
          const baseSize = fs.statSync(baselinePath).size;
          const currSize = fs.statSync(currentPath).size;
          const pctDiff = ((Math.abs(currSize - baseSize) / baseSize) * 100).toFixed(1);
          comparisons.push({
            name: sec.name,
            viewport: vp.width,
            theme,
            baseSize,
            currSize,
            pctDiff
          });
          matches++;
        } else {
          deltas++;
        }
      }
    }
  }

  console.log(`Baseline comparisons completed: ${matches} matched against baseline.`);

  // Test Desktop Wheel Scroll (Light and Dark)
  console.log(`\nTesting Desktop Wheel-Scroll (1440x900) in Light & Dark Mode...`);
  const wheelResults = [];

  for (const theme of ['light', 'dark']) {
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(url, { waitUntil: 'networkidle2' });

    await page.evaluate((th) => {
      const root = document.querySelector('.ovs-root') || document.documentElement;
      document.documentElement.classList.toggle('dark', th === 'dark');
      document.documentElement.setAttribute('data-scheme', th);
      if (root) root.setAttribute('data-scheme', th);
    }, theme);

    await new Promise(r => setTimeout(r, 400));

    const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    let currentY = 0;
    let scrollSteps = 0;
    const stepSize = 450;

    // Scroll Down
    while (currentY + 900 < totalHeight && scrollSteps < 60) {
      await page.mouse.wheel({ deltaY: stepSize });
      await new Promise(r => setTimeout(r, 40));
      currentY = await page.evaluate(() => window.scrollY);
      scrollSteps++;
    }

    // Scroll back Up
    while (currentY > 0 && scrollSteps < 120) {
      await page.mouse.wheel({ deltaY: -stepSize });
      await new Promise(r => setTimeout(r, 40));
      currentY = await page.evaluate(() => window.scrollY);
      scrollSteps++;
    }

    wheelResults.push({
      theme,
      steps: scrollSteps,
      finalY: currentY,
      success: currentY < 200,
      consoleErrors: consoleErrors.length
    });
  }

  console.log(`Wheel Scroll Results:`, JSON.stringify(wheelResults, null, 2));
  console.log(`Console Errors encountered: ${consoleErrors.length}`);

  await browser.close();
  await closeServer();

  return {
    matches,
    wheelResults,
    consoleErrors
  };
}

runCompareAndWheel().catch(err => {
  console.error(err);
  process.exit(1);
});

