import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const PORT = 8976;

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
  if (!fs.existsSync(tempProfileDir)) fs.mkdirSync(tempProfileDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    userDataDir: tempProfileDir,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle2' });
  await page.evaluate(() => window.scrollTo(0, 25293));
  await new Promise(r => setTimeout(r, 400));

  const qpInfo = await page.evaluate(() => {
    const fu = document.getElementById('future-upgrades');
    const em = document.getElementById('emergency');
    const emCard = document.querySelector('.ovs-emergency-card');
    const fuCard = document.querySelector('.ovs-future-upgrades');
    return {
      fu: {
        zIndex: window.getComputedStyle(fu).zIndex,
        opacity: window.getComputedStyle(fu).opacity,
        visibility: window.getComputedStyle(fu).visibility,
        transform: window.getComputedStyle(fu).transform,
        bg: window.getComputedStyle(fu).backgroundColor,
        rect: fu.getBoundingClientRect()
      },
      em: {
        zIndex: window.getComputedStyle(em).zIndex,
        opacity: window.getComputedStyle(em).opacity,
        visibility: window.getComputedStyle(em).visibility,
        bg: window.getComputedStyle(em).backgroundColor,
        rect: em.getBoundingClientRect()
      },
      emCard: {
        bg: window.getComputedStyle(emCard).backgroundColor,
        backdropFilter: window.getComputedStyle(emCard).backdropFilter,
        opacity: window.getComputedStyle(emCard).opacity,
        rect: emCard.getBoundingClientRect()
      },
      fuCard: {
        bg: fuCard ? window.getComputedStyle(fuCard).backgroundColor : null,
        backdropFilter: fuCard ? window.getComputedStyle(fuCard).backdropFilter : null,
        rect: fuCard ? fuCard.getBoundingClientRect() : null
      }
    };
  });
  const elementsAtPoint = await page.evaluate(() => {
    // point in the middle of emergency card
    const em = document.getElementById('emergency');
    const rect = em.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + 150;
    const el = document.elementFromPoint(x, y);
    const all = document.elementsFromPoint(x, y);
    return {
      topEl: el ? el.tagName + '.' + el.className : null,
      stack: all.map(e => ({
        tag: e.tagName,
        id: e.id,
        className: e.className,
        zIndex: window.getComputedStyle(e).zIndex,
        opacity: window.getComputedStyle(e).opacity,
        position: window.getComputedStyle(e).position
      }))
    };
  });
  const items = await page.evaluate(() => {
    const toObj = r => ({ top: r.top, left: r.left, width: r.width, height: r.height, bottom: r.bottom });
    const fu = document.getElementById('future-upgrades');
    const h4s = Array.from(fu.querySelectorAll('h4')).map(h => ({
      text: h.textContent.trim(),
      rect: toObj(h.getBoundingClientRect())
    }));
    const em = document.getElementById('emergency');
    return {
      emRect: toObj(em.getBoundingClientRect()),
      h4s
    };
  });
  await page.evaluate(() => window.scrollTo(0, 18753));
  await new Promise(r => setTimeout(r, 200));

  const qpData = await page.evaluate(() => {
    const q = document.getElementById('quotes');
    const p = document.getElementById('pricing');
    return {
      q: {
        styleTop: q.style.top,
        computedTop: window.getComputedStyle(q).top,
        rect: q.getBoundingClientRect(),
        vis: window.getComputedStyle(q).visibility
      },
      p: {
        styleTop: p.style.top,
        computedTop: window.getComputedStyle(p).top,
        rect: p.getBoundingClientRect(),
        vis: window.getComputedStyle(p).visibility
      }
    };
  });
  const pData = await page.evaluate(() => {
    const p = document.getElementById('pricing');
    const inner = p.querySelector('.stack-card__inner');
    const sec = p.querySelector('section');
    const wrap = p.querySelector('.ovs-wrap');
    const head = p.querySelector('.ovs-head');
    const plans = p.querySelector('.ovs-plans');
    return {
      pHeight: p.offsetHeight,
      innerHeight: inner ? inner.offsetHeight : 0,
      secHeight: sec ? sec.offsetHeight : 0,
      wrapHeight: wrap ? wrap.offsetHeight : 0,
      headHeight: head ? head.offsetHeight : 0,
      plansHeight: plans ? plans.offsetHeight : 0,
    };
  });
  console.log('Pricing breakdown:', JSON.stringify(pData, null, 2));

  await browser.close();
  server.close();
  process.exit(0);
});
