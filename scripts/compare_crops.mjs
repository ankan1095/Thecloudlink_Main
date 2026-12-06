import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  
  const heroLandscape = path.resolve('src/assets/canopy-hero.jpg').replace(/\\/g, '/');
  const heroPortrait = path.resolve('src/assets/canopy-hero-mobile.jpg').replace(/\\/g, '/');

  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head><style>body { margin: 0; background: black; } img { width: 100vw; height: 100vh; object-fit: cover; object-position: center 42%; }</style></head>
    <body><img src="file:///${heroLandscape}"></body>
    </html>
  `);
  await page.screenshot({ path: 'qa/test_crop_canopy_hero_landscape.png' });
  fs.copyFileSync('qa/test_crop_canopy_hero_landscape.png', path.join(ARTIFACT_DIR, 'test_crop_canopy_hero_landscape.png'));

  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head><style>body { margin: 0; background: black; } img { width: 100vw; height: 100vh; object-fit: cover; object-position: center 46%; }</style></head>
    <body><img src="file:///${heroPortrait}"></body>
    </html>
  `);
  await page.screenshot({ path: 'qa/test_crop_canopy_hero_portrait.png' });
  fs.copyFileSync('qa/test_crop_canopy_hero_portrait.png', path.join(ARTIFACT_DIR, 'test_crop_canopy_hero_portrait.png'));

  await browser.close();
  console.log('Saved both crops to qa/ and artifacts');
}

main().catch(console.error);

