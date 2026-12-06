import { startStaticServer } from './server-helper.js';
import puppeteer from 'puppeteer-core';

async function main() {
  const { url, close } = await startStaticServer();
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  await page.evaluate(() => {
    const el = document.getElementById('pricing');
    if (el) el.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: 'qa/mobile_pricing_live_check.png' });

  // Scroll down a bit to see the featured card full body
  await page.evaluate(() => {
    window.scrollBy(0, 350);
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: 'qa/mobile_pricing_featured_card.png' });

  await browser.close();
  close();
  console.log('Mobile pricing checks captured');
}

main().catch(console.error);

