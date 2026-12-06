import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const PORT = 9032;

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

    // Check Hero offset and height
    const heroInfo = await page.evaluate(() => {
      const hero = document.querySelector('.ovs-hero');
      return {
        heroHeight: hero ? hero.offsetHeight : 0,
        servicesTop: document.querySelector('#services')?.offsetTop || 0,
        workTop: document.querySelector('#work')?.offsetTop || 0,
        processTop: document.querySelector('#process')?.offsetTop || 0
      };
    });
    console.log('PAGE LAYOUT:', heroInfo);

    const log = [];
    for (let y = 0; y <= heroInfo.processTop + 500; y += 300) {
      await page.evaluate((scroll) => window.scrollTo(0, scroll), y);
      await new Promise(r => setTimeout(r, 60));
      const active = await page.evaluate(() => {
        const a = document.querySelector('.ovs-links a[data-on]');
        return a ? a.textContent.trim() : 'NONE';
      });
      log.push({ scrollY: y, active });
    }

    // Test reverse scroll back to Hero 0
    const reverseLog = [];
    for (let y = heroInfo.processTop + 500; y >= 0; y -= 600) {
      await page.evaluate((scroll) => window.scrollTo(0, scroll), y);
      await new Promise(r => setTimeout(r, 40));
      const active = await page.evaluate(() => {
        const a = document.querySelector('.ovs-links a[data-on]');
        return a ? a.textContent.trim() : 'NONE';
      });
      reverseLog.push({ scrollY: y, active });
    }
    console.log('REVERSE TRAJECTORY BACK TO TOP:', reverseLog);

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
