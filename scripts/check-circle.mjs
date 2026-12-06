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
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  const circleInfo0 = await page.evaluate(() => {
    const c = document.querySelector('[data-leaves="3"] circle');
    if (!c) return 'No circle found!';
    return {
      outerHTML: c.outerHTML,
      transform: c.getAttribute('transform'),
      styleTransform: c.style.transform,
      computedTransform: window.getComputedStyle(c).transform
    };
  });
  console.log('Circle at scroll 0:', circleInfo0);

  // Scroll to middle of steps
  await page.evaluate(() => {
    const s = document.querySelector('.ovs-steps');
    if (s) {
      const rect = s.getBoundingClientRect();
      const top = window.scrollY + rect.top + rect.height * 0.85;
      window.scrollTo(0, top);
    }
  });
  await new Promise(r => setTimeout(r, 600));

  const circleInfoAfter = await page.evaluate(() => {
    const c = document.querySelector('[data-leaves="3"] circle');
    if (!c) return 'No circle found!';
    return {
      outerHTML: c.outerHTML,
      transform: c.getAttribute('transform'),
      styleTransform: c.style.transform,
      computedTransform: window.getComputedStyle(c).transform,
      scrollY: window.scrollY
    };
  });
  console.log('Circle after scroll to 85% of steps:', circleInfoAfter);

  await browser.close();
  close();
}
main();

