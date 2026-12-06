import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testBtnProps() {
  const server = await preview({ preview: { port: 5240 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5240/');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const result = await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Close detail view"]');
    const craft = document.querySelector('#craft');
    craft.style.visibility = 'hidden';

    // Check all styles on btn
    const cs = window.getComputedStyle(btn);
    return {
      styleAttr: btn.getAttribute('style'),
      position: cs.position,
      display: cs.display,
      visibility: cs.visibility,
      opacity: cs.opacity,
      transform: cs.transform,
      isolation: cs.isolation,
      contain: cs.contain
    };
  });

  console.log('Button Computed Styles:', result);

  await browser.close();
  await server.httpServer.close();
}

testBtnProps().catch(console.error);

