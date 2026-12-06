import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const qaDir = path.join(rootDir, 'qa', 'baseline');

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

async function run() {
  if (!fs.existsSync(qaDir)) fs.mkdirSync(qaDir, { recursive: true });

  const { url, close: closeServer } = await startStaticServer();
  console.log(`Internal static server running at ${url}`);

  const tempProfileDir = path.join(os.tmpdir(), 'pup_base_' + Date.now() + '_' + Math.random().toString(36).slice(2));
  if (!fs.existsSync(tempProfileDir)) fs.mkdirSync(tempProfileDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    userDataDir: tempProfileDir,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  console.log(`Starting baseline capture: ${SECTIONS.length} sections x ${VIEWPORTS.length} viewports x ${THEMES.length} themes = ${SECTIONS.length * VIEWPORTS.length * THEMES.length} captures.`);

  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      console.log(`Setting viewport ${vp.width}x${vp.height} (DPR ${vp.dpr}), theme: ${theme}`);
      await page.setViewport({
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.dpr,
        isMobile: vp.width === 390,
        hasTouch: vp.width === 390
      });

      await page.goto(url, { waitUntil: 'networkidle2' });

      // Apply theme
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
        const filepath = path.join(qaDir, filename);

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

        await new Promise(r => setTimeout(r, 150));

        await page.screenshot({ path: filepath, fullPage: false });
      }
    }
  }

  await browser.close();
  await closeServer();
  try { fs.rmSync(tempProfileDir, { recursive: true, force: true }); } catch (_) {}
  console.log(`All ${SECTIONS.length * VIEWPORTS.length * THEMES.length} baseline screenshots captured successfully in qa/baseline/!`);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
