import { startStaticServer } from './server-helper.js';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

async function main() {
  const { url, close } = await startStaticServer();
  const dir = path.resolve('qa/pricing_stack_verification');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();

  // 1. MOBILE VERIFICATION (Samsung Galaxy A: 360x800)
  console.log('--- MOBILE VERIFICATION (360x800) ---');
  await page.setViewport({ width: 360, height: 800 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  // Locate .ovs-plans within #pricing
  const plansPos = await page.evaluate(() => {
    const p = document.querySelector('#pricing .ovs-plans');
    if (!p) return 0;
    const rect = p.getBoundingClientRect();
    return window.scrollY + rect.top;
  });
  console.log('Plans top position:', plansPos);

  // 1. Scroll to Card 1 docked
  await page.evaluate((top) => window.scrollTo(0, top - 60), plansPos);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_01_card1_docked.png') });

  // 2. Scroll so Card 2 stacks over Card 1
  await page.evaluate((top) => window.scrollTo(0, top + 550), plansPos);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_02_card2_stacking_over_card1.png') });

  // 3. Scroll so Card 3 stacks over Card 2
  await page.evaluate((top) => window.scrollTo(0, top + 1150), plansPos);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_03_card3_stacking_over_card2.png') });

  // 4. Scroll UP in reverse back to Card 1!
  await page.evaluate((top) => window.scrollTo(0, top - 60), plansPos);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_04_reversed_back_to_card1.png') });

  // 2. DESKTOP VERIFICATION (1440x900)
  console.log('--- DESKTOP VERIFICATION (1440x900) ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.reload({ waitUntil: 'networkidle0' });

  await page.evaluate(() => {
    const el = document.getElementById('pricing');
    if (el) el.scrollIntoView({ block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'desk_pricing_3_col_grid.png') });

  await browser.close();
  close();
  console.log('All screenshots saved in qa/pricing_stack_verification/');
}

main().catch(console.error);

