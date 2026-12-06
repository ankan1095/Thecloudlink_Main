import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testVis() {
  const server = await preview({ preview: { port: 5231 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5231/');
  await new Promise(r => setTimeout(r, 800));

  // Open book
  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  // Set #craft visibility to hidden
  const visibleChildren = await page.evaluate(() => {
    const craft = document.querySelector('#craft');
    craft.style.visibility = 'hidden';
    craft.classList.add('is-covered');

    const elements = craft.querySelectorAll('*');
    const visibleEls = [];
    for (const el of elements) {
      const s = window.getComputedStyle(el);
      if (s.visibility === 'visible') {
        visibleEls.push({
          tag: el.tagName,
          className: el.className ? String(el.className).slice(0, 50) : '',
          text: el.innerText ? el.innerText.slice(0, 30) : ''
        });
      }
    }
    return visibleEls;
  });

  console.log('Visible children count when parent is hidden:', visibleChildren.length);
  if (visibleChildren.length > 0) {
    console.log('Sample visible children:', visibleChildren.slice(0, 10));
  }
  await browser.close();
  await server.httpServer.close();
}
testVis().catch(console.error);

