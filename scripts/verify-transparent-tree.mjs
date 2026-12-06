import { startStaticServer } from './server-helper.js';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

async function main() {
  const { url, close } = await startStaticServer();
  const dir = path.resolve('qa/tree_transparent_verification');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  // Locate the steps container
  const stepsTop = await page.evaluate(() => {
    const s = document.querySelector('.ovs-steps');
    if (!s) return 0;
    const rect = s.getBoundingClientRect();
    return window.scrollY + rect.top;
  });

  // Check computed styles of .ovs-tree-col
  const treeColStyles = await page.evaluate(() => {
    const el = document.querySelector('.ovs-tree-col');
    if (!el) return null;
    const cs = window.getComputedStyle(el);
    return {
      background: cs.background,
      backgroundColor: cs.backgroundColor,
      boxShadow: cs.boxShadow,
      borderRadius: cs.borderRadius
    };
  });
  console.log('treeColStyles:', treeColStyles);

  // Capture Step 1
  await page.evaluate((top) => window.scrollTo(0, top - 250), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_transparent_tree_step1.png') });

  // Capture Step 2
  await page.evaluate((top) => window.scrollTo(0, top + 200), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_transparent_tree_step2.png') });

  // Capture Step 3 (Canopy full bloom)
  await page.evaluate((top) => window.scrollTo(0, top + 600), stepsTop);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, 'mob_transparent_tree_step3.png') });

  await browser.close();
  close();
  console.log('Screenshots captured in qa/tree_transparent_verification/');
}

main().catch(console.error);

