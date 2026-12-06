import { startStaticServer } from './server-helper.js';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

async function main() {
  const { url, close } = await startStaticServer();
  const dir = path.resolve('qa/craft_books_verification');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  // Locate #craft
  await page.evaluate(() => {
    const el = document.getElementById('craft');
    if (el) el.scrollIntoView({ block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: path.join(dir, 'mob_craft_books_full.png') });

  // Scroll down slightly so #craft is docked and next card begins to approach
  await page.evaluate(() => {
    window.scrollBy(0, 200);
  });
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: path.join(dir, 'mob_craft_books_docked.png') });

  await browser.close();
  close();
  console.log('Screenshots saved in qa/craft_books_verification/');
}

main().catch(console.error);

