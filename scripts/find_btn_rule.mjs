import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testBtn() {
  const server = await preview({ preview: { port: 5234 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5234/');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const details = await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Close detail view"]');
    const parent = btn.parentElement;
    const craft = document.querySelector('#craft');

    craft.style.visibility = 'hidden';

    return {
      craftVis: window.getComputedStyle(craft).visibility,
      parentVis: window.getComputedStyle(parent).visibility,
      btnVis: window.getComputedStyle(btn).visibility,
      btnInlineVis: btn.style.visibility,
      parentInlineVis: parent.style.visibility
    };
  });

  console.log('Visibility details:', details);

  await browser.close();
  await server.httpServer.close();
}
testBtn().catch(console.error);
