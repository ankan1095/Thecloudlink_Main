import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const QA_DIR = 'qa/flagship_repro';
if (!fs.existsSync(QA_DIR)) fs.mkdirSync(QA_DIR, { recursive: true });

async function reproduce() {
  const server = await preview({ preview: { port: 5230 } });
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:5230/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  console.log('--- REPRODUCING FLAGSHIP BLANK AREA BUG (360x800) ---');

  // 1. Scroll to Flagship section (#craft)
  const craftY = await page.evaluate(() => {
    const craft = document.querySelector('#craft');
    return craft ? craft.getBoundingClientRect().top + window.scrollY : 0;
  });
  console.log('Craft section Y:', craftY);
  await page.evaluate(y => window.scrollTo(0, y), craftY);
  await new Promise(r => setTimeout(r, 800));

  // 2. Click the first book ("Websites & Web Apps" or "Android & iOS Apps")
  // Let's inspect books in Flagship
  const bookClicked = await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-stage [data-book-id], .fl-spine, [role="button"]');
    // Look for book with text containing "Android" or any book item
    const allBooks = document.querySelectorAll('[data-book-idx], [data-book-id], .fl-spine');
    console.log('Found book elements:', allBooks.length);
    if (allBooks.length > 0) {
      allBooks[1] ? allBooks[1].click() : allBooks[0].click();
      return true;
    }
    // Fallback: click any element inside craft that has role=button or pointer
    const cardCraft = document.querySelector('#craft');
    const clickable = cardCraft ? cardCraft.querySelector('button, [role="button"]') : null;
    if (clickable) {
      clickable.click();
      return true;
    }
    return false;
  });
  console.log('Book clicked:', bookClicked);
  await new Promise(r => setTimeout(r, 1000));

  // Take screenshot of opened book
  await page.screenshot({ path: path.join(QA_DIR, 'opened_book_initial.png') });

  // Check if detail view is open
  const isReaderOpen = await page.evaluate(() => {
    const closeBtn = document.querySelector('button[aria-label="Close detail view"]');
    const craft = document.querySelector('#craft');
    return {
      hasCloseBtn: !!closeBtn,
      craftH: craft ? craft.offsetHeight : null,
      craftTop: craft ? craft.getBoundingClientRect().top : null
    };
  });
  console.log('Reader state:', isReaderOpen);

  // 3. Scroll in 50px increments and log
  const log = [];
  const startY = await page.evaluate(() => window.scrollY);
  console.log(`Starting step scroll from Y=${startY} for 20 steps (50px each)...`);

  for (let i = 0; i <= 25; i++) {
    const curY = startY + (i * 50);
    await page.evaluate(y => window.scrollTo(0, y), curY);
    await new Promise(r => setTimeout(r, 200));

    const stepData = await page.evaluate(sy => {
      const craft = document.querySelector('#craft');
      const services = document.querySelector('#services');
      const vh = window.innerHeight;
      const craftRect = craft ? craft.getBoundingClientRect() : null;
      const servRect = services ? services.getBoundingClientRect() : null;

      const craftStyle = craft ? window.getComputedStyle(craft) : null;
      const isCovered = craft ? craft.classList.contains('is-covered') : false;
      const craftVis = craftStyle ? craftStyle.visibility : null;
      const craftPos = craftStyle ? craftStyle.position : null;
      const craftTopStyle = craftStyle ? craftStyle.top : null;

      // Check text in viewport
      const closeBtn = document.querySelector('button[aria-label="Close detail view"]');
      const closeRect = closeBtn ? closeBtn.getBoundingClientRect() : null;
      const closeInVp = closeRect ? (closeRect.top < vh && closeRect.bottom > 0) : false;

      // Is craft in viewport?
      const craftInVp = craftRect ? (craftRect.top < vh && craftRect.bottom > 0) : false;
      const servInVp = servRect ? (servRect.top < vh && servRect.bottom > 0) : false;

      // Are there any visible child texts inside craft?
      const visibleTexts = [];
      if (craft) {
        const textNodes = craft.querySelectorAll('h2, h3, h4, p, button, span');
        for (const el of textNodes) {
          const r = el.getBoundingClientRect();
          const s = window.getComputedStyle(el);
          if (r.top < vh && r.bottom > 0 && s.visibility === 'visible' && s.opacity !== '0') {
            visibleTexts.push(el.innerText ? el.innerText.slice(0, 30) : el.tagName);
            if (visibleTexts.length > 5) break;
          }
        }
      }

      // Check ScrollTrigger for craft
      let stData = null;
      if (window.ScrollTrigger) {
        const triggers = window.ScrollTrigger.getAll();
        const tr = triggers.find(t => t.trigger === services);
        if (tr) {
          stData = {
            start: Math.round(tr.start),
            end: Math.round(tr.end),
            progress: Math.round(tr.progress * 1000) / 1000,
            isActive: tr.isActive
          };
        }
      }

      return {
        scrollY: sy,
        craftTop: craftRect ? Math.round(craftRect.top) : null,
        craftBottom: craftRect ? Math.round(craftRect.bottom) : null,
        craftHeight: craft ? craft.offsetHeight : null,
        craftVis,
        isCovered,
        craftPos,
        craftTopStyle,
        servTop: servRect ? Math.round(servRect.top) : null,
        servInVp,
        craftInVp,
        closeInVp,
        visibleTextsCount: visibleTexts.length,
        sampleTexts: visibleTexts.slice(0, 3),
        stData,
        isBlankSkyOnly: !servInVp && (!craftInVp || craftVis === 'hidden' || visibleTexts.length === 0)
      };
    }, curY);

    log.push(stepData);
    if (stepData.isBlankSkyOnly || stepData.isCovered) {
      // Capture screenshot of blank or covered step
      await page.screenshot({ path: path.join(QA_DIR, `step_y${curY}_blank_${stepData.isBlankSkyOnly}.png`) });
    }
    console.log(JSON.stringify(stepData));
  }

  fs.writeFileSync(path.join(QA_DIR, 'repro_log.json'), JSON.stringify(log, null, 2));
  console.log('Repro complete! Check qa/flagship_repro/repro_log.json');

  await browser.close();
  await server.httpServer.close();
}

reproduce().catch(console.error);

