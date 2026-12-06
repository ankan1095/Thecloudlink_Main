import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import { PNG } from 'pngjs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function analyzeOuter(buf) {
  const png = PNG.sync.read(buf);
  const w = png.width, h = png.height;
  const bw = Math.round(w * 0.15), bh = Math.round(h * 0.15);
  let total = 0, fol = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < bw || x >= w - bw || y < bh || y >= h - bh) {
        total++;
        const idx = (w * y + x) << 2;
        const r = png.data[idx], g = png.data[idx+1], b = png.data[idx+2];
        const isFol = (g > r + 15 && g > b - 5) || (g > r && g > b && r + g + b < 400) || (r < 85 && g < 85 && b < 85) || (g > 110 && g > b + 20 && r > 70);
        if (isFol) fol++;
      }
    }
  }
  return {
    foliagePercent: (fol / total * 100).toFixed(2) + '%',
    foliagePixels: fol,
    totalPixels: total
  };
}

async function testOrigins() {
  const server = await preview({ preview: { port: 5227 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5227/');
  await new Promise(r => setTimeout(r, 600));

  // Test combinations of transformOrigin and rotate
  const tests = [
    { scale: 2.2, rotate: -2.5, origin: '50% 42%' },
    { scale: 2.2, rotate: 0, origin: '50% 42%' },
    { scale: 2.2, rotate: -2.5, origin: '52% 38%' },
    { scale: 2.2, rotate: 0, origin: '52% 38%' },
    { scale: 2.3, rotate: 0, origin: '52% 38%' },
    { scale: 2.4, rotate: 0, origin: '52% 38%' },
    { scale: 2.5, rotate: 0, origin: '52% 36%' },
    { scale: 2.6, rotate: 0, origin: '52% 36%' }
  ];

  for (const t of tests) {
    await page.evaluate((cfg) => {
      const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
      if (zoom) {
        zoom.style.transform = 'scale(' + cfg.scale + ') rotate(' + cfg.rotate + 'deg)';
        zoom.style.transformOrigin = cfg.origin;
      }
    }, t);
    await new Promise(r => setTimeout(r, 300));
    const stage = await page.$('.ovs-fin-stage');
    const buf = await stage.screenshot();
    const res = analyzeOuter(buf);
    console.log(JSON.stringify(t), '-> foliage:', res.foliagePercent, '(' + res.foliagePixels + '/' + res.totalPixels + ')');
  }

  await browser.close();
  await server.httpServer.close();
}
testOrigins().catch(console.error);

