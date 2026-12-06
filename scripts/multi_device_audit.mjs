import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

async function runMultiDeviceAudit() {
  const server = await createServer({
    server: { port: 4198 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4198');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const devices = [
    { name: 'Samsung Galaxy A (360x800)', width: 360, height: 800, isMobile: true },
    { name: 'Google Pixel 7 (412x915)', width: 412, height: 915, isMobile: true },
    { name: 'iPhone 14 (390x844)', width: 390, height: 844, isMobile: true },
    { name: 'Tablet (768x1024)', width: 768, height: 1024, isMobile: false }
  ];

  const results = [];

  for (const dev of devices) {
    console.log(`\nTesting ${dev.name}...`);
    const page = await browser.newPage();
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewport({
      width: dev.width,
      height: dev.height,
      isMobile: dev.isMobile,
      hasTouch: dev.isMobile,
      deviceScaleFactor: 2
    });

    await page.goto('http://localhost:4198', { waitUntil: 'networkidle2' });

    // Check page horizontal overflow
    const overflowCheck = await page.evaluate(() => {
      const docW = document.documentElement.scrollWidth;
      const clientW = document.documentElement.clientWidth;
      return {
        docW,
        clientW,
        hasHorizontalOverflow: docW > clientW
      };
    });

    // Scroll through the entire page in increments
    const scrollMax = await page.evaluate(() => document.documentElement.scrollHeight);
    const scrollStep = Math.round(dev.height * 0.8);
    let errorDuringScroll = null;

    try {
      for (let y = 0; y < scrollMax; y += scrollStep) {
        await page.evaluate((currY) => window.scrollTo(0, currY), y);
        await new Promise(r => setTimeout(r, 40));
      }
      // Scroll back up to 0
      for (let y = scrollMax; y >= 0; y -= scrollStep * 2) {
        await page.evaluate((currY) => window.scrollTo(0, currY), y);
        await new Promise(r => setTimeout(r, 40));
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await new Promise(r => setTimeout(r, 100));
    } catch (err) {
      errorDuringScroll = err.message;
    }

    // Verify sections at top
    const topVisibility = await page.evaluate(() => {
      const about = document.getElementById('about');
      const craft = document.getElementById('craft');
      const services = document.getElementById('services');
      return {
        about: about ? window.getComputedStyle(about).visibility : 'not found',
        craft: craft ? window.getComputedStyle(craft).visibility : 'not found',
        services: services ? window.getComputedStyle(services).visibility : 'not found'
      };
    });

    results.push({
      device: dev.name,
      width: dev.width,
      height: dev.height,
      horizontalOverflow: overflowCheck.hasHorizontalOverflow,
      docWidth: overflowCheck.docW,
      clientWidth: overflowCheck.clientW,
      consoleErrorsCount: consoleErrors.length,
      consoleErrors,
      errorDuringScroll,
      topVisibilityAfterReverse: topVisibility
    });

    await page.close();
  }

  console.log('\n=======================================');
  console.log('MULTI-DEVICE AUDIT RESULTS:');
  console.log('=======================================');
  console.log(JSON.stringify(results, null, 2));

  await browser.close();
  await server.close();
}

runMultiDeviceAudit().catch(console.error);

