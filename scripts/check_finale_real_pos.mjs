import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function main() {
  const server = await createServer({
    server: { port: 5191, hmr: false }
  });
  await server.listen();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:5191', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const bounds = await page.evaluate(() => {
    const fin = document.querySelector('[data-sec="finale"]');
    if (!fin) return null;
    const b = fin.getBoundingClientRect();
    const docH = document.documentElement.scrollHeight;
    return {
      rectTop: b.top,
      absTop: b.top + window.scrollY,
      offsetHeight: fin.offsetHeight,
      offsetTop: fin.offsetTop,
      offsetParentTag: fin.offsetParent ? fin.offsetParent.tagName : null,
      docH
    };
  });

  console.log('FINALE BOUNDS:', bounds);

  await browser.close();
  await server.close();
}

main().catch(console.error);

