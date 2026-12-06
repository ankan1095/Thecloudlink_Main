import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_pricing_peek');

const PORT = 8985;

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
      await new Promise(r => setTimeout(r, 1000));

      const pos = await page.evaluate(() => {
        const q = document.getElementById('quotes');
        const p = document.getElementById('pricing');
        return {
          qTop: q ? q.getBoundingClientRect().top + window.scrollY : 0,
          qHeight: q ? q.offsetHeight : 0,
          pTop: p ? p.getBoundingClientRect().top + window.scrollY : 0,
          pHeight: p ? p.offsetHeight : 0
        };
      });

      console.log(`[${vp.name}] qTop: ${pos.qTop}, qHeight: ${pos.qHeight}, pTop: ${pos.pTop}, pHeight: ${pos.pHeight}`);

      const startY = Math.max(0, pos.pTop - 600);
      const endY = pos.pTop + 400;

      for (let y = startY; y <= endY; y += 100) {
        await page.evaluate((topY) => window.scrollTo({ top: topY, behavior: 'instant' }), y);
        await new Promise(r => setTimeout(r, 80));
        await page.screenshot({ path: path.join(outDir, `${vp.name}_y${y}.png`) });
      }
    }
    console.log('Done capturing peek screenshots!');
  } catch (err) {
    console.error('Error in capture:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});

