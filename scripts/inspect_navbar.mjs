import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

async function testNavbar() {
  const server = await createServer({
    server: { port: 4194 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4194');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4194', { waitUntil: 'networkidle2' });

  // 1. Take screenshot of navbar in Light Mode
  const nav = await page.$('.ovs-nav');
  if (nav) {
    await nav.screenshot({ path: 'qa/navbar_mobile_light.png' });
    console.log('Saved qa/navbar_mobile_light.png');
  }

  // 2. Click theme button to switch to Dark Mode
  const themeBtn = await page.$('.ovs-icon-btn:not(.ovs-burger)');
  if (themeBtn) {
    await themeBtn.click();
    await new Promise(r => setTimeout(r, 400));
    await nav.screenshot({ path: 'qa/navbar_mobile_dark.png' });
    console.log('Saved qa/navbar_mobile_dark.png');
  }

  // 3. Click burger to open mobile menu
  const burgerBtn = await page.$('.ovs-burger');
  if (burgerBtn) {
    await burgerBtn.click();
    await new Promise(r => setTimeout(r, 400));
    await nav.screenshot({ path: 'qa/navbar_mobile_burger_open.png' });
    console.log('Saved qa/navbar_mobile_burger_open.png');
  }

  // Inspect computed styles
  const details = await page.evaluate(() => {
    const iconBtns = Array.from(document.querySelectorAll('.ovs-icon-btn'));
    return iconBtns.map((btn, i) => {
      const computed = window.getComputedStyle(btn);
      const svg = btn.querySelector('svg');
      const svgComputed = svg ? window.getComputedStyle(svg) : null;
      const path = svg ? svg.querySelector('path, circle') : null;
      const pathComputed = path ? window.getComputedStyle(path) : null;
      const spans = Array.from(btn.querySelectorAll('span')).map(s => {
        const sc = window.getComputedStyle(s);
        return {
          width: sc.width,
          height: sc.height,
          background: sc.backgroundColor,
          color: sc.color,
          display: sc.display,
          opacity: sc.opacity,
          visibility: sc.visibility
        };
      });
      return {
        index: i,
        className: btn.className,
        width: computed.width,
        height: computed.height,
        background: computed.backgroundColor,
        color: computed.color,
        filter: computed.filter,
        backdropFilter: computed.backdropFilter || computed.webkitBackdropFilter,
        boxShadow: computed.boxShadow,
        svg: svgComputed ? {
          width: svgComputed.width,
          height: svgComputed.height,
          color: svgComputed.color,
          stroke: pathComputed ? pathComputed.stroke : svgComputed.stroke,
          fill: pathComputed ? pathComputed.fill : svgComputed.fill
        } : null,
        spansCount: spans.length,
        spans
      };
    });
  });

  console.log('Button details:', JSON.stringify(details, null, 2));

  await browser.close();
  await server.close();
}

testNavbar().catch(console.error);
