import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function generateWebpAssets() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const page = await browser.newPage();

  // 1. Desktop: canopy-hero-4k.webp (3840x2160) from canopy-hero.jpg
  const deskSrcPath = path.resolve('src/assets/canopy-hero.jpg');
  const deskSrcData = fs.readFileSync(deskSrcPath).toString('base64');

  console.log('Generating 3840x2160 WebP for desktop...');
  const deskWebpBase64 = await page.evaluate(async (base64) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 3840;
        canvas.height = 2160;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, 3840, 2160);
        const dataUrl = canvas.toDataURL('image/webp', 0.90);
        resolve(dataUrl.split(',')[1]);
      };
      img.src = 'data:image/jpeg;base64,' + base64;
    });
  }, deskSrcData);

  const deskOutPath = path.resolve('src/assets/canopy-hero-4k.webp');
  fs.writeFileSync(deskOutPath, Buffer.from(deskWebpBase64, 'base64'));
  console.log(`Saved ${deskOutPath} (${fs.statSync(deskOutPath).size} bytes)`);

  // 2. Mobile: canopy-hero-mobile-2k.webp (2048x3660) from canopy-hero-mobile.jpg
  const mobSrcPath = path.resolve('src/assets/canopy-hero-mobile.jpg');
  const mobSrcData = fs.readFileSync(mobSrcPath).toString('base64');

  console.log('Generating 2048x3660 WebP for mobile...');
  const mobWebpBase64 = await page.evaluate(async (base64) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 2048;
        canvas.height = 3660;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, 2048, 3660);
        const dataUrl = canvas.toDataURL('image/webp', 0.90);
        resolve(dataUrl.split(',')[1]);
      };
      img.src = 'data:image/jpeg;base64,' + base64;
    });
  }, mobSrcData);

  const mobOutPath = path.resolve('src/assets/canopy-hero-mobile-2k.webp');
  fs.writeFileSync(mobOutPath, Buffer.from(mobWebpBase64, 'base64'));
  console.log(`Saved ${mobOutPath} (${fs.statSync(mobOutPath).size} bytes)`);

  await browser.close();
  console.log('High-res WebP assets generated successfully!');
}

generateWebpAssets().catch(console.error);

