import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testReverse() {
  const server = await preview({ preview: { port: 5251 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true });
  await page.goto('http://localhost:5251/');
  await new Promise(r => setTimeout(r, 600));

  // Open book
  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  // Scroll forward to 5000 (covered)
  await page.evaluate(() => window.scrollTo(0, 5000));
  await new Promise(r => setTimeout(r, 400));

  const at5000 = await page.evaluate(() => {
    const craft = document.querySelector('#craft');
    return {
      vis: window.getComputedStyle(craft).visibility,
      isCovered: craft.classList.contains('is-covered')
    };
  });
  console.log('At Y=5000 (forward):', at5000);

  // Scroll reverse back to 4700 (Services moving down, uncovering craft)
  await page.evaluate(() => window.scrollTo(0, 4700));
  await new Promise(r => setTimeout(r, 400));

  const at4700 = await page.evaluate(() => {
    const craft = document.querySelector('#craft');
    return {
      vis: window.getComputedStyle(craft).visibility,
      isCovered: craft.classList.contains('is-covered')
    };
  });
  console.log('At Y=4700 (reverse):', at4700);

  await browser.close();
  await server.httpServer.close();
}
testReverse().catch(console.error);

