import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

async function fastAudit() {
  const server = await createServer({
    server: { 
      port: 4330,
      watch: { ignored: ['**/*'] },
      hmr: false
    }
  });
  await server.listen();
  console.log('Dev server running on http://localhost:4330');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const viewports = [
    { name: 'Android 360x800', width: 360, height: 800 },
    { name: 'Android 576x1280 (User Video)', width: 576, height: 1280 },
    { name: 'iPhone/Android 390x844', width: 390, height: 844 },
    { name: 'Desktop 1440x900', width: 1440, height: 900, isMobile: false }
  ];

  const summary = {};

  for (const vp of viewports) {
    const page = await browser.newPage();
    const isMob = vp.isMobile !== false;
    await page.setViewport({ width: vp.width, height: vp.height, isMobile: isMob, hasTouch: isMob, deviceScaleFactor: isMob ? 2 : 1 });
    await page.goto('http://localhost:4330', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const auditData = await page.evaluate(async (vh, vw, isMobile) => {
      const scrollH = document.documentElement.scrollHeight;
      const step = 200;
      const totalSteps = Math.ceil((scrollH - vh) / step);

      // Downward Scroll
      let blanksDown = 0;
      const downDetails = [];
      for (let s = 0; s <= totalSteps; s++) {
        const y = Math.min(s * step, scrollH - vh);
        window.scrollTo(0, y);
        // Minimal tick for layout
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        // Check visible elements
        const elements = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, span, li, button, .fl-book-card, svg.ovs-tree, .ovs-stat'));
        const inView = elements.filter(el => {
          const r = el.getBoundingClientRect();
          const cs = window.getComputedStyle(el);
          return (
            r.bottom > 64 &&
            r.top < vh &&
            r.width > 0 &&
            r.height > 0 &&
            cs.visibility !== 'hidden' &&
            cs.display !== 'none' &&
            parseFloat(cs.opacity) > 0.05
          );
        });

        if (inView.length === 0) {
          blanksDown++;
          if (downDetails.length < 5) downDetails.push({ step: s, y });
        }
      }

      // Upward (Reverse) Scroll
      let blanksUp = 0;
      const upDetails = [];
      for (let s = totalSteps; s >= 0; s--) {
        const y = Math.min(s * step, scrollH - vh);
        window.scrollTo(0, y);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        const elements = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, span, li, button, .fl-book-card, svg.ovs-tree, .ovs-stat'));
        const inView = elements.filter(el => {
          const r = el.getBoundingClientRect();
          const cs = window.getComputedStyle(el);
          return (
            r.bottom > 64 &&
            r.top < vh &&
            r.width > 0 &&
            r.height > 0 &&
            cs.visibility !== 'hidden' &&
            cs.display !== 'none' &&
            parseFloat(cs.opacity) > 0.05
          );
        });

        if (inView.length === 0) {
          blanksUp++;
          if (upDetails.length < 5) upDetails.push({ step: s, y });
        }
      }

      // Check section states after reverse scroll finishes back at top
      window.scrollTo(0, 0);
      await new Promise(r => setTimeout(r, 100));

      const sections = ['about', 'craft', 'services', 'technology-selection', 'work', 'process', 'project-confirmation', 'written-agreement', 'pricing', 'support', 'contact'].map(id => {
        const el = document.getElementById(id);
        if (!el) return { id, exists: false };
        const cs = window.getComputedStyle(el);
        return {
          id,
          visibility: cs.visibility,
          opacity: cs.opacity,
          position: cs.position
        };
      });

      return {
        totalHeight: scrollH,
        totalSteps,
        blanksDown,
        blanksUp,
        downDetails,
        upDetails,
        sections
      };
    }, vp.height, vp.width, isMob);

    summary[vp.name] = auditData;
    console.log(`[${vp.name}] Height: ${auditData.totalHeight}px, Steps: ${auditData.totalSteps}, Blanks Down: ${auditData.blanksDown}, Blanks Up: ${auditData.blanksUp}`);
    await page.close();
  }

  await browser.close();
  await server.close();

  console.log('\n=== COMPLETE MULTI-DEVICE AUDIT SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));
}

fastAudit().catch(err => {
  console.error(err);
  process.exit(1);
});

