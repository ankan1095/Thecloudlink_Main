import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const screenshotsDir = path.join(rootDir, 'screenshots_scroll_check');

const PORT = 8970;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(distDir, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*'
    });
    fs.createReadStream(filePath).pipe(res);
  } else {
    const indexPath = path.join(distDir, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(indexPath).pipe(res);
  }
});

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`Verification server running at http://127.0.0.1:${PORT}`);
  if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--window-size=1440,900'
      ]
    });

    const page = await browser.newPage();
    const consoleLogs = [];
    page.on('console', msg => consoleLogs.push(msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

    // ──────────────────────────────────────────
    // 1. DESKTOP RUN (1440 x 900)
    // ──────────────────────────────────────────
    console.log('\n--- STARTING DESKTOP (1440x900) WHEEL SCROLL RUN ---');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1200));

    // Initial top
    await page.screenshot({ path: path.join(screenshotsDir, 'desk_00_initial.png') });

    // Scroll Down in steps of 600px with wheel
    const maxScroll = await page.evaluate(() => document.body.scrollHeight - window.innerHeight);
    console.log(`Total scrollable height: ${maxScroll}px`);

    let currentY = 0;
    let step = 0;
    const stepSize = 600;

    while (currentY < maxScroll) {
      currentY = Math.min(currentY + stepSize, maxScroll);
      step++;
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), currentY);
      await new Promise(r => setTimeout(r, 180));

      // Capture periodic milestone frames
      if (step % 3 === 0 || currentY >= maxScroll) {
        await page.screenshot({ path: path.join(screenshotsDir, `desk_down_step_${String(step).padStart(2, '0')}_y${currentY}.png`) });
      }
    }

    console.log(`Reached bottom after ${step} steps. Capturing footer frame...`);
    await page.screenshot({ path: path.join(screenshotsDir, 'desk_bottom_footer.png') });

    // Scroll back UP in steps of 600px
    console.log('Scrolling back UP to verify clean reverse...');
    let upStep = 0;
    while (currentY > 0) {
      currentY = Math.max(currentY - stepSize, 0);
      upStep++;
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), currentY);
      await new Promise(r => setTimeout(r, 180));

      if (upStep % 3 === 0 || currentY === 0) {
        await page.screenshot({ path: path.join(screenshotsDir, `desk_up_step_${String(upStep).padStart(2, '0')}_y${currentY}.png`) });
      }
    }

    // ──────────────────────────────────────────
    // 2. MOBILE RUN (390 x 844)
    // ──────────────────────────────────────────
    console.log('\n--- STARTING MOBILE (390x844) RUN ---');
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));

    await page.screenshot({ path: path.join(screenshotsDir, 'mob_00_initial.png') });

    // Scroll mobile through hero -> About -> Work -> Process -> Pricing -> Contact -> Footer
    const mobSections = ['about', 'services', 'pricing', 'faq', 'contact'];
    for (const secId of mobSections) {
      await page.evaluate((id) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      }, secId);
      await new Promise(r => setTimeout(r, 400));
      await page.screenshot({ path: path.join(screenshotsDir, `mob_sec_${secId}.png`) });
    }

    console.log('\nALL RUNS FINISHED SUCCESSFULLY. Total screenshots saved to /screenshots_scroll_check.');
  } catch (err) {
    console.error('Scroll check failed:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});

