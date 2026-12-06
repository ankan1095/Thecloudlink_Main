import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'screenshots_inner_container');

const PORT = 8995;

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

    for (const vp of [{ name: 'wide', w: 1920, h: 1080 }, { name: 'desk', w: 1440, h: 900 }, { name: 'mob', w: 390, h: 844 }]) {
      await page.setViewport({ width: vp.w, height: vp.h });
      await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const stats = await page.evaluate(() => {
        const em = document.getElementById('emergency');
        const wrap = em ? em.querySelector('.ovs-wrap') : null;
        const panel = em ? em.querySelector('.ovs-emergency-card') : null;
        const fu = document.getElementById('future-upgrades');
        const fuWrap = fu ? fu.querySelector('.ovs-wrap') : null;
        const fuPanel = fu ? fu.querySelector('.ovs-future-upgrades') : null;

        return {
          emWrap: wrap ? {
            width: wrap.offsetWidth,
            maxWidth: window.getComputedStyle(wrap).maxWidth,
            paddingLeft: window.getComputedStyle(wrap).paddingLeft,
            paddingRight: window.getComputedStyle(wrap).paddingRight
          } : null,
          emPanel: panel ? {
            width: panel.offsetWidth,
            parentWidth: panel.parentElement.clientWidth,
            fillsContainer: panel.offsetWidth === panel.parentElement.clientWidth
          } : null,
          fuWrap: fuWrap ? {
            width: fuWrap.offsetWidth,
            maxWidth: window.getComputedStyle(fuWrap).maxWidth
          } : null,
          fuPanel: fuPanel ? {
            width: fuPanel.offsetWidth,
            parentWidth: fuPanel.parentElement.clientWidth,
            fillsContainer: fuPanel.offsetWidth === fuPanel.parentElement.clientWidth
          } : null
        };
      });

      console.log(`\n=== Container Stats for ${vp.name} (${vp.w}px) ===`);
      console.log(JSON.stringify(stats, null, 2));

      // Scroll to emergency and capture
      const y = await page.evaluate(() => {
        const el = document.getElementById('emergency');
        return el ? el.getBoundingClientRect().top + window.scrollY : 25000;
      });
      await page.evaluate((topY) => window.scrollTo(0, topY), y);
      await new Promise(r => setTimeout(r, 200));
      await page.screenshot({ path: path.join(outDir, `${vp.name}_emergency_container.png`) });
    }

    console.log('Container check done!');
  } catch (err) {
    console.error('Error in container check:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});
