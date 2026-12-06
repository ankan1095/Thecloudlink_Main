import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

async function verifyReverseScroll() {
  const server = await createServer({
    server: { port: 4196 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4196');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4196', { waitUntil: 'networkidle2' });

  // 1. Scroll all the way down to y = 5000 in steps
  console.log('--- SCROLLING DOWN ---');
  for (let y = 0; y <= 5000; y += 500) {
    await page.evaluate((currY) => window.scrollTo(0, currY), y);
    await new Promise(r => setTimeout(r, 60));
  }

  // 2. Check state at y = 5000: earlier cards should be hidden
  let check5000 = await page.evaluate(() => {
    const about = document.getElementById('about');
    const craft = document.getElementById('craft');
    const services = document.getElementById('services');
    return {
      about: about ? window.getComputedStyle(about).visibility : 'null',
      craft: craft ? window.getComputedStyle(craft).visibility : 'null',
      services: services ? window.getComputedStyle(services).visibility : 'null'
    };
  });
  console.log('At y=5000 (down):', check5000);

  // 3. Scroll back UP in steps: 5000 -> 3500 -> 2000 -> 500 -> 0
  console.log('--- SCROLLING UP (REVERSE) ---');
  const reverseSteps = [4000, 3000, 2000, 1000, 0];
  const reverseResults = [];

  for (const y of reverseSteps) {
    await page.evaluate((currY) => window.scrollTo(0, currY), y);
    await new Promise(r => setTimeout(r, 100));

    const state = await page.evaluate((currY) => {
      const about = document.getElementById('about');
      const craft = document.getElementById('craft');
      const services = document.getElementById('services');
      return {
        y: currY,
        about: about ? {
          visibility: window.getComputedStyle(about).visibility,
          opacity: window.getComputedStyle(about).opacity
        } : null,
        craft: craft ? {
          visibility: window.getComputedStyle(craft).visibility,
          opacity: window.getComputedStyle(craft).opacity
        } : null,
        services: services ? {
          visibility: window.getComputedStyle(services).visibility,
          opacity: window.getComputedStyle(services).opacity
        } : null
      };
    }, y);
    reverseResults.push(state);
  }

  console.log('Reverse Scroll Results:', JSON.stringify(reverseResults, null, 2));

  // Verify at y=0, #about and #craft MUST be visible!
  const finalState = reverseResults[reverseResults.length - 1];
  const passed = finalState.about.visibility === 'visible' && finalState.craft.visibility === 'visible';
  console.log('TEST PASSED:', passed ? 'YES! 100% VISIBILITY RESTORED ON REVERSE SCROLL' : 'NO');

  await browser.close();
  await server.close();
}

verifyReverseScroll().catch(console.error);

