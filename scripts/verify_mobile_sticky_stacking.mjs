import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

async function verifyMobileSticky() {
  const server = await createServer({
    server: { 
      port: 4335,
      watch: { ignored: ['**/*'] },
      hmr: false
    }
  });
  await server.listen();
  console.log('Dev server running on http://localhost:4335');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4335', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  // Check initial styles of stack-cards on mobile
  const checkResults = await page.evaluate(async () => {
    const cards = Array.from(document.querySelectorAll('.stack-card'));
    const initial = cards.slice(0, 5).map(c => {
      const cs = window.getComputedStyle(c);
      return {
        id: c.id,
        position: cs.position,
        top: cs.top,
        zIndex: cs.zIndex,
        minHeight: cs.minHeight
      };
    });

    // Scroll to #craft
    const craft = document.getElementById('craft');
    craft.scrollIntoView({ block: 'start' });
    await new Promise(r => setTimeout(r, 150));

    const craftRect = craft.getBoundingClientRect();
    const about = document.getElementById('about');
    const aboutRect = about.getBoundingClientRect();

    // Scroll further so craft is pinned and services enters
    window.scrollBy(0, 400);
    await new Promise(r => setTimeout(r, 150));

    const services = document.getElementById('services');
    const servicesRect = services ? services.getBoundingClientRect() : null;

    return {
      initial,
      atCraft: {
        craftTop: Math.round(craftRect.top),
        aboutBottom: Math.round(aboutRect.bottom)
      },
      atServices: {
        servicesTop: servicesRect ? Math.round(servicesRect.top) : null
      }
    };
  });

  console.log('Mobile Sticky Card Verification:', JSON.stringify(checkResults, null, 2));

  await browser.close();
  await server.close();
}

verifyMobileSticky().catch(console.error);

