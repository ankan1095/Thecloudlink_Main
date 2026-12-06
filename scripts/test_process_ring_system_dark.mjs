import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function main() {
  const server = await createServer({
    server: { port: 5194, hmr: false }
  });
  await server.listen();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  // Simulate system prefers-color-scheme: dark (very common on modern Android phones!)
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await page.setViewport({ width: 360, height: 800, isMobile: true });
  await page.goto('http://localhost:5194', { waitUntil: 'networkidle2' });

  // Test 1: Page has data-scheme="light", class=""
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-scheme', 'light');
    document.documentElement.classList.remove('dark');
    const root = document.querySelector('.ovs-root');
    if (root) root.setAttribute('data-scheme', 'light');
  });

  await new Promise(r => setTimeout(r, 400));

  const lightWithSystemDark = await page.evaluate(() => {
    const c = document.querySelector('.process-ring-card');
    const h3 = c ? c.querySelector('h3') : null;
    return {
      bg: c ? window.getComputedStyle(c).backgroundColor : null,
      color: c ? window.getComputedStyle(c).color : null,
      h3Color: h3 ? window.getComputedStyle(h3).color : null,
      classes: c ? c.className : null
    };
  });

  console.log('TEST 1 (data-scheme="light" + system prefers dark):', lightWithSystemDark);

  await browser.close();
  await server.close();
}

main().catch(console.error);

