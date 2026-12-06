import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function main() {
  const server = await createServer({
    server: { port: 5195, hmr: false }
  });
  await server.listen();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true });
  await page.goto('http://localhost:5195', { waitUntil: 'networkidle2' });

  // Light mode (default or forced)
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-scheme', 'light');
    document.documentElement.classList.remove('dark');
    const root = document.querySelector('.ovs-root');
    if (root) root.setAttribute('data-scheme', 'light');
  });

  await new Promise(r => setTimeout(r, 500));

  const styles = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.process-ring-card'));
    const root = document.querySelector('.ovs-root');
    const htmlClasses = document.documentElement.className;
    const rootScheme = root ? root.getAttribute('data-scheme') : null;
    return {
      htmlClasses,
      rootScheme,
      cardCount: cards.length,
      cards: cards.map((c, i) => {
        const comp = window.getComputedStyle(c);
        const h3 = c.querySelector('h3');
        const h3Comp = h3 ? window.getComputedStyle(h3) : null;
        const p = c.querySelector('p:not(.process-ring-tagline)');
        const pComp = p ? window.getComputedStyle(p) : null;
        return {
          idx: i,
          className: c.className,
          backgroundColor: comp.backgroundColor,
          color: comp.color,
          borderColor: comp.borderColor,
          boxShadow: comp.boxShadow,
          h3Color: h3Comp ? h3Comp.color : null,
          pColor: pComp ? pComp.color : null
        };
      })
    };
  });

  console.log('PROCESS_RING_STYLES:', JSON.stringify(styles, null, 2));

  await browser.close();
  await server.close();
}

main().catch(console.error);

