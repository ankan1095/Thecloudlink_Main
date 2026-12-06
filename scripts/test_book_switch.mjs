import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testSwitch() {
  const server = await preview({ preview: { port: 5295 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5295/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  const craftY = await page.evaluate(() => {
    const c = document.querySelector('#craft');
    return c ? c.getBoundingClientRect().top + window.scrollY : 0;
  });
  await page.evaluate((y) => { window.scrollTo(0, y); }, craftY);
  await new Promise(r => setTimeout(r, 400));

  // Click Book 0
  await page.evaluate(() => {
    const cards = document.querySelectorAll('#craft .fl-book-card, [data-book-id]');
    if (cards[0]) cards[0].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const book0Title = await page.evaluate(() => {
    const openState = document.querySelector('.fl-open-state');
    const t = openState ? openState.querySelector('h3, h2, span, p') : null;
    return openState ? (t ? t.textContent.slice(0, 60).trim() : 'open-state-found') : 'none';
  });

  // Close Book 0
  await page.evaluate(() => {
    const closeBtn = document.querySelector('button[aria-label="Close detail view"]');
    if (closeBtn) closeBtn.click();
  });
  await new Promise(r => setTimeout(r, 500));

  // Click Book 1
  await page.evaluate(() => {
    const cards = document.querySelectorAll('#craft .fl-book-card, [data-book-id]');
    if (cards[1]) cards[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const book1Title = await page.evaluate(() => {
    const openState = document.querySelector('.fl-open-state');
    const t = openState ? openState.querySelector('h3, h2, span, p') : null;
    return openState ? (t ? t.textContent.slice(0, 60).trim() : 'open-state-found') : 'none';
  });

  console.log('Book 0 opened:', book0Title);
  console.log('Book 1 opened:', book1Title);

  await browser.close();
  await server.httpServer.close();
}

testSwitch().catch(console.error);
