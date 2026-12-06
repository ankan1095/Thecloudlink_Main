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
  await page.setViewport({ width: 600, height: 1000 });

  const videoPath = path.resolve('qa/latest_finale_video.mp4').replace(/\\/g, '/');
  
  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <body style="margin:0;background:black;display:flex;align-items:center;justify-content:center;height:100vh;">
      <video id="v" src="file:///${videoPath}" style="max-width:100%;max-height:100%;" controls></video>
    </body>
    </html>
  `);

  await page.waitForFunction(() => {
    const v = document.getElementById('v');
    return v && v.readyState >= 2;
  });

  const duration = await page.evaluate(() => document.getElementById('v').duration);
  console.log(`Video duration: ${duration}s`);

  // Sample 6 frames across the video
  const times = [0.5, 2, 4, 6, 8, 10].filter(t => t < duration);
  if (times.length === 0) times.push(0);

  for (let i = 0; i < times.length; i++) {
    const t = times[i];
    await page.evaluate((time) => {
      const v = document.getElementById('v');
      v.currentTime = time;
    }, t);
    await new Promise(r => setTimeout(r, 400));
    const outPath = `qa/video_frame_${i}.png`;
    await page.screenshot({ path: outPath });
    fs.copyFileSync(outPath, path.join(ARTIFACT_DIR, `video_frame_${i}.png`));
    console.log(`Captured frame at ${t}s -> video_frame_${i}.png`);
  }

  await browser.close();
}

main().catch(console.error);

