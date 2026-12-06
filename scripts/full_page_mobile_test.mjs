import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

async function testFullPage() {
  const server = await createServer({
    server: { port: 4197 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4197');

  const dir = path.resolve('qa/full_mobile_audit_final');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  // Standard Android screen size (Samsung Galaxy S21 / A53 / Pixel): 360 x 800
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4197', { waitUntil: 'networkidle2' });

  // 1. Initial Hero view
  await page.screenshot({ path: path.join(dir, '01_hero.png') });
  console.log('Captured 01_hero.png');

  // Key sections to test
  const targetSections = [
    { id: 'about', label: '02_about' },
    { id: 'craft', label: '03_craft_books' },
    { id: 'services', label: '04_services' },
    { id: 'technology-selection', label: '05_tech_selection' },
    { id: 'work', label: '06_work' },
    { id: 'process', label: '07_process_tree' },
    { id: 'pricing', label: '08_pricing' },
    { id: 'faq', label: '09_faq' },
    { id: 'contact', label: '10_contact' }
  ];

  for (const sec of targetSections) {
    const el = await page.$(`#${sec.id}`);
    if (el) {
      await page.evaluate((elem) => {
        elem.scrollIntoView({ behavior: 'instant', block: 'start' });
      }, el);
      // Wait for ScrollTrigger update
      await new Promise(r => setTimeout(r, 400));
      await page.screenshot({ path: path.join(dir, `${sec.label}.png`) });
      console.log(`Captured ${sec.label}.png`);
    }
  }

  // Check footer
  const footer = await page.$('footer, .ovs-foot');
  if (footer) {
    await page.evaluate((elem) => elem.scrollIntoView({ behavior: 'instant', block: 'end' }), footer);
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(dir, '11_footer.png') });
    console.log('Captured 11_footer.png');
  }

  // Scroll all the way back to top
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(dir, '12_back_to_top.png') });
  console.log('Captured 12_back_to_top.png');

  // Check console errors
  const metrics = await page.evaluate(() => {
    return {
      docWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollY: window.scrollY
    };
  });
  console.log('Final Metrics:', metrics);

  await browser.close();
  await server.close();
}

testFullPage().catch(console.error);

