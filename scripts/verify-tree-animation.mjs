import { startStaticServer } from './server-helper.js';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

async function main() {
  const { url, close } = await startStaticServer();
  const dir = path.resolve('qa/tree_animation_verification');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();

  // 1. DESKTOP VERIFICATION (1440x900)
  console.log('--- 1. DESKTOP VERIFICATION (1440x900) ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  // Locate the steps container
  const stepsTop = await page.evaluate(() => {
    const s = document.querySelector('.ovs-steps');
    if (!s) return 0;
    const rect = s.getBoundingClientRect();
    return window.scrollY + rect.top;
  });
  console.log('Steps top:', stepsTop);

  // Scroll to step 1
  await page.evaluate((top) => window.scrollTo(0, top - 200), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'desk_01_tree_start_seed.png') });

  // Scroll to step 2 (lower branches)
  await page.evaluate((top) => window.scrollTo(0, top + 500), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'desk_02_tree_sapling.png') });

  // Scroll to step 3 (upper branches)
  await page.evaluate((top) => window.scrollTo(0, top + 1200), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'desk_03_tree_branches.png') });

  // Scroll to step 4 (full canopy filled with golden leaves!)
  await page.evaluate((top) => window.scrollTo(0, top + 2000), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'desk_04_tree_full_canopy_leaves.png') });

  // Scroll to next card sliding over
  await page.evaluate((top) => window.scrollTo(0, top + 2700), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'desk_05_next_card_sliding_over.png') });

  // Scroll UP in reverse back to step 1!
  await page.evaluate((top) => window.scrollTo(0, top - 200), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'desk_06_tree_reversed_on_scroll_up.png') });

  // 2. MOBILE VERIFICATION (390x844)
  console.log('--- 2. MOBILE VERIFICATION (390x844) ---');
  await page.setViewport({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle0' });

  const mobStepsTop = await page.evaluate(() => {
    const s = document.querySelector('.ovs-steps');
    if (!s) return 0;
    const rect = s.getBoundingClientRect();
    return window.scrollY + rect.top;
  });

  // Mobile Step 1
  await page.evaluate((top) => window.scrollTo(0, top - 250), mobStepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_01_tree_start_seed.png') });

  // Mobile Step 2
  await page.evaluate((top) => window.scrollTo(0, top + 350), mobStepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_02_tree_sapling.png') });

  // Mobile Step 3
  await page.evaluate((top) => window.scrollTo(0, top + 900), mobStepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_03_tree_branches.png') });

  // Mobile Step 4 (Full canopy leaves!)
  await page.evaluate((top) => window.scrollTo(0, top + 1500), mobStepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_04_tree_full_canopy_leaves.png') });

  // Mobile Next card sliding over
  await page.evaluate((top) => window.scrollTo(0, top + 2100), mobStepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_05_next_card_sliding_over.png') });

  console.log('All verification screenshots captured in qa/tree_animation_verification/');
  await browser.close();
  close();
}
main();

