import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_side_strips');

const PORT = 8990;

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
      await new Promise(r => setTimeout(r, 800));

      const cardStats = await page.evaluate((vpW) => {
        const cards = Array.from(document.querySelectorAll('.stack-card'));
        return cards.map(c => {
          const cs = window.getComputedStyle(c);
          const rect = c.getBoundingClientRect();
          const leftGap = rect.left;
          const rightGap = vpW - rect.right;
          return {
            id: c.id || c.getAttribute('data-card-index'),
            width: rect.width,
            leftGap,
            rightGap,
            marginLeft: cs.marginLeft,
            marginRight: cs.marginRight,
            scale: cs.transform
          };
        });
      }, vp.w);

      console.log(`\n=== Card Dimensions for ${vp.name} (${vp.w}px) ===`);
      console.log(JSON.stringify(cardStats.slice(0, 8), null, 2));

      // Scroll to a stacked card area and take screenshot
      const em = await page.evaluate(() => {
        const el = document.getElementById('emergency') || document.getElementById('pricing');
        return el ? el.getBoundingClientRect().top + window.scrollY : 20000;
      });

      await page.evaluate((y) => window.scrollTo({ top: y - 200, behavior: 'instant' }), em);
      await new Promise(r => setTimeout(r, 200));
      await page.screenshot({ path: path.join(outDir, `${vp.name}_stacked_cards.png`) });
    }
    console.log('Side strip verification done!');
  } catch (err) {
    console.error('Error in side strip check:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});

