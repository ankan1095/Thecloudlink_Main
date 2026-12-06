import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_navbar');

const PORT = 9035;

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

    // Scroll so section text passes directly under the navbar
    await page.evaluate(() => window.scrollTo(0, 3800));
    await new Promise(r => setTimeout(r, 400));

    const lightStyles = await page.evaluate(() => {
      const navIn = document.querySelector('.ovs-nav-in');
      const cs = window.getComputedStyle(navIn);
      return {
        background: cs.backgroundColor,
        backdropFilter: cs.backdropFilter || cs.webkitBackdropFilter,
        border: cs.border,
        boxShadow: cs.boxShadow,
        height: cs.height,
        borderRadius: cs.borderRadius
      };
    });
    console.log('NAVBAR LIGHT STYLES:', lightStyles);
    await page.screenshot({ path: path.join(outDir, 'navbar_light_scroll.png') });

    // Switch to dark mode
    await page.evaluate(() => {
      document.querySelector('.ovs-root').setAttribute('data-scheme', 'dark');
    });
    await new Promise(r => setTimeout(r, 700));

    const darkStyles = await page.evaluate(() => {
      const navIn = document.querySelector('.ovs-nav-in');
      const cs = window.getComputedStyle(navIn);
      return {
        background: cs.backgroundColor,
        backdropFilter: cs.backdropFilter || cs.webkitBackdropFilter,
        border: cs.border,
        boxShadow: cs.boxShadow
      };
    });
    console.log('NAVBAR DARK STYLES:', darkStyles);
    await page.screenshot({ path: path.join(outDir, 'navbar_dark_scroll.png') });

    // Mobile check at 390px
    await page.setViewport({ width: 390, height: 844 });
    await page.evaluate(() => {
      document.querySelector('.ovs-root').setAttribute('data-scheme', 'light');
    });
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(outDir, 'navbar_mobile_390.png') });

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
