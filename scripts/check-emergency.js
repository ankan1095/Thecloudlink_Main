import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_emergency');

const PORT = 8975;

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
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  let browser;
  try {
    const tempProfileDir = path.join(rootDir, '.puppeteer_temp_' + Date.now());
    if (!fs.existsSync(tempProfileDir)) fs.mkdirSync(tempProfileDir, { recursive: true });

    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      userDataDir: tempProfileDir,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
    });

    const page = await browser.newPage();

    for (const vp of [{ name: 'desk', w: 1440, h: 900 }, { name: 'mob', w: 390, h: 844 }]) {
      await page.setViewport({ width: vp.w, height: vp.h });
      await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 1000));

      // Locate #future-upgrades and #emergency
      const pos = await page.evaluate(() => {
        const fu = document.getElementById('future-upgrades');
        const em = document.getElementById('emergency');
        return {
          fuTop: fu ? fu.getBoundingClientRect().top + window.scrollY : 0,
          fuHeight: fu ? fu.offsetHeight : 0,
          emTop: em ? em.getBoundingClientRect().top + window.scrollY : 0,
          emHeight: em ? em.offsetHeight : 0
        };
      });

      console.log(`[${vp.name}] fuTop: ${pos.fuTop}, fuHeight: ${pos.fuHeight}, emTop: ${pos.emTop}, emHeight: ${pos.emHeight}`);

      // Scroll across future-upgrades -> emergency in increments of 100px
      const startY = Math.max(0, pos.emTop - 700);
      const endY = pos.emTop + pos.emHeight + 200;

      let idx = 0;
      for (let y = startY; y <= endY; y += 150) {
        await page.evaluate((topY) => window.scrollTo({ top: topY, behavior: 'instant' }), y);
        await new Promise(r => setTimeout(r, 100));
        await page.screenshot({ path: path.join(outDir, `${vp.name}_y${y}.png`) });
        idx++;
      }
    }
    console.log('Done capturing screenshots!');
  } catch (err) {
    console.error('Error in capture:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});
