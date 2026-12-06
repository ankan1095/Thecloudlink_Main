import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function printBtnHtml() {
  const server = await preview({ preview: { port: 5249 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5249/');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const info = await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Close detail view"]');
    return {
      outerHTML: btn ? btn.outerHTML : null,
      parentOuterHTML: btn ? btn.parentElement.outerHTML : null
    };
  });

  console.log('Close button outerHTML:', info.outerHTML);
  await browser.close();
  await server.httpServer.close();
}
printBtnHtml().catch(console.error);

