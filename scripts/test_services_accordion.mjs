import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testServicesAccordion() {
  const server = await preview({ preview: { port: 5252 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true });
  await page.goto('http://localhost:5252/');
  await new Promise(r => setTimeout(r, 600));

  // Scroll to services
  const servY = await page.evaluate(() => {
    const s = document.querySelector('#services');
    return s ? s.getBoundingClientRect().top + window.scrollY : 0;
  });
  await page.evaluate(y => window.scrollTo(0, y), servY);
  await new Promise(r => setTimeout(r, 400));

  // Open multiple accordion rows in services
  await page.evaluate(() => {
    const btns = document.querySelectorAll('#services .ovs-svc-h button');
    if (btns[0]) btns[0].click();
    if (btns[1]) btns[1].click();
    if (btns[2]) btns[2].click();
  });
  await new Promise(r => setTimeout(r, 600));

  console.log('--- TESTING SERVICES ACCORDION EXPANSION SCROLL ---');
  const startY = await page.evaluate(() => window.scrollY);
  const steps = [];
  for (let i = 0; i <= 15; i++) {
    const y = startY + (i * 100);
    await page.evaluate(sy => window.scrollTo(0, sy), y);
    await new Promise(r => setTimeout(r, 120));

    const data = await page.evaluate(sy => {
      const serv = document.querySelector('#services');
      const tech = document.querySelector('#technology-selection');
      const vh = window.innerHeight;
      const sRect = serv ? serv.getBoundingClientRect() : null;
      const tRect = tech ? tech.getBoundingClientRect() : null;

      const servVis = serv ? window.getComputedStyle(serv).visibility : null;
      const isCovered = serv ? serv.classList.contains('is-covered') : false;

      const sInVp = sRect ? (sRect.top < vh && sRect.bottom > 0) : false;
      const tInVp = tRect ? (tRect.top < vh && tRect.bottom > 0) : false;

      return {
        scrollY: sy,
        servTop: sRect ? Math.round(sRect.top) : null,
        servBottom: sRect ? Math.round(sRect.bottom) : null,
        servVis,
        isCovered,
        techTop: tRect ? Math.round(tRect.top) : null,
        tInVp,
        sInVp,
        isBlankSkyOnly: !tInVp && (!sInVp || servVis === 'hidden')
      };
    }, y);
    steps.push(data);
    console.log(JSON.stringify(data));
  }

  const anyBlank = steps.some(s => s.isBlankSkyOnly);
  console.log('Services accordion test has any blank?', anyBlank);

  await browser.close();
  await server.httpServer.close();
}
testServicesAccordion().catch(console.error);

