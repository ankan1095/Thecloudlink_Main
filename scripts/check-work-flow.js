import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_work');

const PORT = 9025;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(distDir, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(path.join(distDir, 'index.html')).pipe(res);
  }
});

server.listen(PORT, '127.0.0.1', async () => {
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const tempProfileDir = path.join(rootDir, '.puppeteer_temp_' + Date.now());
  fs.mkdirSync(tempProfileDir, { recursive: true });

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      userDataDir: tempProfileDir,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });

    await page.waitForSelector('#work');
    await page.waitForSelector('#privacy');

    const positions = await page.evaluate(() => {
      const work = document.querySelector('#work');
      const privacy = document.querySelector('#privacy');
      return {
        workTop: work ? work.offsetTop : 0,
        workHeight: work ? work.offsetHeight : 0,
        privacyTop: privacy ? privacy.offsetTop : 0,
        privacyHeight: privacy ? privacy.offsetHeight : 0
      };
    });

    console.log('POSITIONS:', positions);

    // Scroll through Work and transition into Privacy
    const blankMoments = [];
    for (let y = positions.workTop; y <= positions.privacyTop + 800; y += 150) {
      await page.evaluate((scroll) => window.scrollTo(0, scroll), y);
      await new Promise(r => setTimeout(r, 50));

      const frame = await page.evaluate((scroll) => {
        const nav = document.querySelector('.ovs-nav');
        const navBottom = nav ? nav.getBoundingClientRect().bottom : 84;
        const head = document.querySelector('.ovs-work-head');
        const headRect = head ? head.getBoundingClientRect() : null;
        const cards = Array.from(document.querySelectorAll('.ovs-card'));
        const cardRects = cards.map(c => c.getBoundingClientRect());
        const priv = document.querySelector('#privacy');
        const privRect = priv ? priv.getBoundingClientRect() : null;

        const visibleCards = cardRects.filter(r => r.right > 0 && r.left < window.innerWidth);
        const isHeadVisible = headRect && headRect.bottom > navBottom && headRect.top < window.innerHeight;
        const isPrivVisible = privRect && privRect.top < window.innerHeight && privRect.bottom > navBottom;

        return {
          y: scroll,
          visibleCardCount: visibleCards.length,
          isHeadVisible,
          isPrivVisible,
          headTop: headRect ? headRect.top : 0,
          privTop: privRect ? privRect.top : 0,
          isBlank: visibleCards.length === 0 && !isHeadVisible && !isPrivVisible
        };
      }, y);

      if (frame.isBlank) {
        blankMoments.push(frame);
      }
    }

    console.log(`CHECK COMPLETE: ${blankMoments.length} blank moments detected.`);
    if (blankMoments.length > 0) {
      console.log('Sample blank frames:', blankMoments.slice(0, 5));
    }

    // Mobile 390px test
    const mobilePage = await browser.newPage();
    await mobilePage.setViewport({ width: 390, height: 844 });
    await mobilePage.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });
    await mobilePage.waitForSelector('#work');

    const mobileCheck = await mobilePage.evaluate(() => {
      const work = document.querySelector('#work');
      const track = document.querySelector('.ovs-track');
      const cards = Array.from(document.querySelectorAll('.ovs-card'));
      const dots = Array.from(document.querySelectorAll('.ovs-work-dot'));
      return {
        workHeight: work.offsetHeight,
        trackOverflowX: window.getComputedStyle(track).overflowX,
        cardCount: cards.length,
        dotsCount: dots.length
      };
    });
    console.log('MOBILE 390 CHECK:', mobileCheck);
    await mobilePage.screenshot({ path: path.join(outDir, 'work_mobile_390.png') });
    await mobilePage.close();
    await page.evaluate((y) => window.scrollTo(0, y), positions.workTop + positions.workHeight - 900);
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(outDir, 'work_orange_settled.png') });

    // Capture screenshot as Privacy rises over Work
    await page.evaluate((y) => window.scrollTo(0, y), positions.privacyTop - 300);
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(outDir, 'privacy_rising.png') });

  } catch (err) {
    console.error(err);
  } finally {
    if (browser) await browser.close();
    server.close();
    try {
      fs.rmSync(tempProfileDir, { recursive: true, force: true });
    } catch (e) {}
    process.exit(0);
  }
});
