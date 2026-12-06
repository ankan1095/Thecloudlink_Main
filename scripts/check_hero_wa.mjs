import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function main() {
  const server = await createServer({ server: { port: 5198, hmr: false } });
  await server.listen();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  try {
    const viewports = [
      { w: 360, h: 640 },
      { w: 360, h: 800 },
      { w: 390, h: 844 },
      { w: 412, h: 915 }
    ];

    for (const vp of viewports) {
      const page = await browser.newPage();
      await page.setViewport({ width: vp.w, height: vp.h });
      await page.goto('http://localhost:5198/', { waitUntil: 'networkidle2' });

      const res = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('.ovs-hero-actions a')).map(b => {
          const r = b.getBoundingClientRect();
          return {
            text: b.innerText.trim(),
            left: Math.round(r.left),
            right: Math.round(r.right),
            top: Math.round(r.top),
            bottom: Math.round(r.bottom),
            width: Math.round(r.width),
            height: Math.round(r.height)
          };
        });

        const wa = document.querySelector('.ovs-whatsapp-float, #whatsapp-float, [aria-label*="WhatsApp"]');
        let waRect = null;
        if (wa) {
          const r = wa.getBoundingClientRect();
          waRect = {
            left: Math.round(r.left),
            right: Math.round(r.right),
            top: Math.round(r.top),
            bottom: Math.round(r.bottom)
          };
        }

        // Test overlap with any button
        const overlaps = btns.map(b => {
          if (!waRect) return false;
          const overlapX = !(b.right < waRect.left || b.left > waRect.right);
          const overlapY = !(b.bottom < waRect.top || b.top > waRect.bottom);
          return { button: b.text, overlaps: overlapX && overlapY };
        });

        return { btns, waRect, overlaps };
      });

      console.log(`\nViewport ${vp.w}x${vp.h}:`);
      console.log('Buttons:', res.btns);
      console.log('WhatsApp:', res.waRect);
      console.log('Overlaps:', res.overlaps);

      await page.close();
    }
  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch(console.error);

