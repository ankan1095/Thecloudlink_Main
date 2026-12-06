import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_footer');

const PORT = 9005;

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
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
    });

    const runView = async (width, height, label) => {
      const page = await browser.newPage();
      await page.setViewport({ width, height });
      await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });

      // Scroll smoothly down to the footer
      await page.evaluate(async () => {
        const total = document.body.scrollHeight;
        for (let y = 0; y <= total; y += 300) {
          window.scrollTo(0, y);
          await new Promise(r => setTimeout(r, 20));
        }
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise(r => setTimeout(r, 600));
      });

      // Capture char positions
      const charData = await page.evaluate(() => {
        const chars = Array.from(document.querySelectorAll('.ovs-wm-char'));
        return chars.map(c => ({
          text: c.textContent,
          rect: c.getBoundingClientRect(),
          styleTransform: c.style.transform,
          computedTransform: window.getComputedStyle(c).transform
        }));
      });

      console.log(`[${label}] Char data at end of scroll:`, JSON.stringify(charData, null, 2));

      await page.screenshot({ path: path.join(outDir, `footer_${label}.png`) });
      await page.close();
    };

    await runView(1440, 900, 'desktop_1440');
    await runView(390, 844, 'mobile_390');

  } catch (err) {
    console.error('Error during check:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    try {
      fs.rmSync(tempProfileDir, { recursive: true, force: true });
    } catch (e) {}
    process.exit(0);
  }
});
