import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_tree_cta');

const PORT = 9000;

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
  if (!fs.existsSync(tempProfileDir)) fs.mkdirSync(tempProfileDir, { recursive: true });

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      userDataDir: tempProfileDir,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    for (const vp of [{ name: 'desk', w: 1440, h: 900 }, { name: 'mob', w: 390, h: 844 }]) {
      await page.setViewport({ width: vp.w, height: vp.h });
      await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const finPos = await page.evaluate(() => {
        const fin = document.querySelector('.ovs-fin');
        const card = document.querySelector('.ovs-fin-card');
        const cs = card ? window.getComputedStyle(card) : null;
        return {
          finTop: fin ? fin.getBoundingClientRect().top + window.scrollY : 29000,
          cardWidth: card ? card.offsetWidth : 0,
          cardBorderRadius: cs ? cs.borderTopLeftRadius : null,
          cardShadow: cs ? cs.boxShadow : null
        };
      });

      console.log(`[${vp.name}] finTop: ${finPos.finTop}, cardWidth: ${finPos.cardWidth}, radius: ${finPos.cardBorderRadius}`);

      // Capture Contact -> Finale slide-over progression
      const startY = Math.max(0, finPos.finTop - 500);
      const endY = finPos.finTop + 500;

      for (let y = startY; y <= endY; y += 150) {
        await page.evaluate((topY) => window.scrollTo(0, topY), y);
        await new Promise(r => setTimeout(r, 120));
        await page.screenshot({ path: path.join(outDir, `${vp.name}_y${y}.png`) });
      }
    }

    console.log('Tree CTA verification done!');
  } catch (err) {
    console.error('Error in tree CTA check:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});
