import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const QA_DIR = 'qa/flagship_verified';
if (!fs.existsSync(QA_DIR)) fs.mkdirSync(QA_DIR, { recursive: true });

async function verifyFullDock() {
  const server = await preview({ preview: { port: 5250 } });
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:5250/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  console.log('--- TESTING FULL DOCKING INTO SERVICES ---');
  // Open book
  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  // Scroll through to 5100 in 100px steps
  const steps = [];
  for (let y = 3500; y <= 5200; y += 100) {
    await page.evaluate(sy => window.scrollTo(0, sy), y);
    await new Promise(r => setTimeout(r, 150));

    const data = await page.evaluate(sy => {
      const craft = document.querySelector('#craft');
      const services = document.querySelector('#services');
      const vh = window.innerHeight;
      const cRect = craft ? craft.getBoundingClientRect() : null;
      const sRect = services ? services.getBoundingClientRect() : null;

      const isCovered = craft ? craft.classList.contains('is-covered') : false;
      const craftVis = craft ? window.getComputedStyle(craft).visibility : null;

      const cInVp = cRect ? (cRect.top < vh && cRect.bottom > 0) : false;
      const sInVp = sRect ? (sRect.top < vh && sRect.bottom > 0) : false;

      return {
        scrollY: sy,
        craftTop: cRect ? Math.round(cRect.top) : null,
        craftBottom: cRect ? Math.round(cRect.bottom) : null,
        craftVis,
        isCovered,
        servTop: sRect ? Math.round(sRect.top) : null,
        servInVp: sInVp,
        isBlankSkyOnly: !sInVp && (!cInVp || craftVis === 'hidden')
      };
    }, y);
    steps.push(data);
    console.log(JSON.stringify(data));
  }

  const anyBlank = steps.some(s => s.isBlankSkyOnly);
  console.log('Any blank sky step?', anyBlank);

  await browser.close();
  await server.httpServer.close();
}

verifyFullDock().catch(console.error);

