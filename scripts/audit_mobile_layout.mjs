import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

async function audit() {
  const server = await createServer({
    server: { port: 4195 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4195');

  const dir = path.resolve('qa/mobile_audit');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const vWidth = 360;
  const vHeight = 800;
  await page.setViewport({ width: vWidth, height: vHeight, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4195', { waitUntil: 'networkidle2' });

  // 1. Check total page dimensions
  const pageDims = await page.evaluate(() => {
    return {
      docWidth: document.documentElement.scrollWidth,
      docHeight: document.documentElement.scrollHeight,
      winWidth: window.innerWidth,
      winHeight: window.innerHeight
    };
  });
  console.log('Page Dims:', pageDims);

  // 2. Check for horizontal overflow elements
  const overflowEls = await page.evaluate(() => {
    const docW = document.documentElement.clientWidth;
    const elements = document.querySelectorAll('*');
    const offenders = [];
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.right > docW + 2 || rect.left < -2) {
        offenders.push({
          tag: el.tagName,
          id: el.id,
          className: el.className,
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          docW
        });
      }
    }
    return offenders.slice(0, 15);
  });
  console.log('Horizontal Overflow Elements:', JSON.stringify(overflowEls, null, 2));

  // 3. Scroll down step-by-step and inspect stacking & visible sections
  const totalH = pageDims.docHeight;
  const step = 400;
  const scrollReports = [];

  for (let y = 0; y < Math.min(totalH, 8000); y += step) {
    await page.evaluate((currY) => window.scrollTo(0, currY), y);
    await new Promise(r => setTimeout(r, 100));

    const status = await page.evaluate((currY) => {
      const vh = window.innerHeight;
      const cards = Array.from(document.querySelectorAll('.stack-card, #process, .ovs-foot, .ovs-hero'));
      const inView = [];
      cards.forEach(c => {
        const rect = c.getBoundingClientRect();
        // Visible in viewport if top < vh and bottom > 0
        if (rect.top < vh && rect.bottom > 0) {
          const style = window.getComputedStyle(c);
          inView.push({
            id: c.id || c.className.split(' ')[0],
            top: Math.round(rect.top),
            bottom: Math.round(rect.bottom),
            height: Math.round(rect.height),
            visibility: style.visibility,
            opacity: style.opacity,
            position: style.position,
            stickyTop: style.top,
            zIndex: style.zIndex
          });
        }
      });
      return {
        y: currY,
        inViewCount: inView.length,
        inView
      };
    }, y);

    scrollReports.push(status);

    // Save screenshot every 1200px
    if (y % 1200 === 0) {
      await page.screenshot({ path: path.join(dir, `scroll_${y}.png`) });
    }
  }

  fs.writeFileSync(path.join(dir, 'scroll_report.json'), JSON.stringify(scrollReports, null, 2));
  console.log('Saved qa/mobile_audit/scroll_report.json');

  // Let's print out points where 3 or more sections are overlapping simultaneously!
  const highOverlaps = scrollReports.filter(r => r.inViewCount >= 3);
  console.log(`Steps with 3+ sections simultaneously in viewport: ${highOverlaps.length} out of ${scrollReports.length}`);
  if (highOverlaps.length > 0) {
    console.log('First 3 high overlap cases:', JSON.stringify(highOverlaps.slice(0, 3), null, 2));
  }

  await browser.close();
  await server.close();
}

audit().catch(console.error);

