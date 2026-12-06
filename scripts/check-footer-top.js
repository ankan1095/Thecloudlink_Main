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

const PORT = 9015;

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
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
    });

    const checkView = async (width, height, label) => {
      const page = await browser.newPage();
      await page.setViewport({ width, height });
      await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });

      // Scroll so footer top is at viewport
      await page.evaluate(() => {
        document.querySelector('.ovs-foot').scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      await new Promise(r => setTimeout(r, 400));

      const entryMetrics = await page.evaluate(() => {
        const nav = document.querySelector('.ovs-nav');
        const navRect = nav ? nav.getBoundingClientRect() : null;
        const labelEl = document.querySelector('.ovs-news-label');
        const labelRect = labelEl ? labelEl.getBoundingClientRect() : null;
        return {
          labelTopOnEnter: labelRect ? labelRect.top : 0,
          navBottom: navRect ? navRect.bottom : 0,
          isCutOnEnter: labelRect && navRect ? labelRect.top < navRect.bottom : false
        };
      });

      console.log(`[${label}] Metrics on scroll into footer:`, JSON.stringify(entryMetrics, null, 2));

      // Scroll to bottom
      await page.evaluate(async () => {
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise(r => setTimeout(r, 600));
      });

      await page.waitForSelector('.ovs-foot');

      const metrics = await page.evaluate(() => {
        const nav = document.querySelector('.ovs-nav');
        const navRect = nav ? nav.getBoundingClientRect() : null;
        const labelEl = document.querySelector('.ovs-news-label');
        const labelRect = labelEl ? labelEl.getBoundingClientRect() : null;
        const footTop = document.querySelector('.ovs-foot-top');
        const footTopRect = footTop ? footTop.getBoundingClientRect() : null;
        const footer = document.querySelector('.ovs-foot');
        const footRect = footer ? footer.getBoundingClientRect() : null;
        const wm = document.querySelector('.ovs-wordmark');
        const bottom = document.querySelector('.ovs-foot-bottom');

        return {
          viewportHeight: window.innerHeight,
          navBottom: navRect ? navRect.bottom : 0,
          labelTop: labelRect ? labelRect.top : 0,
          labelBottom: labelRect ? labelRect.bottom : 0,
          footTopTop: footTopRect ? footTopRect.top : 0,
          footRectTop: footRect ? footRect.top : 0,
          isCutUnderNav: labelRect && navRect ? labelRect.top < navRect.bottom : false,
          breakdown: {
            footTotal: footer ? footer.offsetHeight : 0,
            footPaddingTop: footer ? window.getComputedStyle(footer).paddingTop : 0,
            topHeight: footTop ? footTop.offsetHeight : 0,
            wmHeight: wm ? wm.offsetHeight : 0,
            wmMarginTop: wm ? window.getComputedStyle(wm).marginTop : 0,
            bottomHeight: bottom ? bottom.offsetHeight : 0
          }
        };
      });

      console.log(`[${label}] Metrics at end of scroll:`, JSON.stringify(metrics, null, 2));

      await page.screenshot({ path: path.join(outDir, `footer_top_${label}.png`) });
      await page.close();
    };

    await checkView(1440, 900, 'desktop_1440');
    await checkView(1024, 768, 'tablet_1024');
    await checkView(390, 844, 'mobile_390');

  } catch (err) {
    console.error('Error during footer top check:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    try {
      fs.rmSync(tempProfileDir, { recursive: true, force: true });
    } catch (e) {}
    process.exit(0);
  }
});
