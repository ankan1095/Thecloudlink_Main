import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

async function runStepScrollAudit() {
  const previewServer = await preview({
    preview: { port: 4323 }
  });
  console.log('Production preview server running on http://localhost:4323');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const viewports = [
    { name: 'Android 360x800', width: 360, height: 800 },
    { name: 'Android 576x1280 (User Phone Video)', width: 576, height: 1280 },
    { name: 'Android/iOS 390x844', width: 390, height: 844 }
  ];

  const results = {};

  for (const vp of viewports) {
    console.log(`\n========================================`);
    console.log(`TESTING VIEWPORT: ${vp.name}`);
    console.log(`========================================`);

    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.goto('http://localhost:4323', { waitUntil: 'networkidle2' });

    // Wait for GSAP initialization
    await new Promise(r => setTimeout(r, 600));

    // Downward scroll test
    const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    const stepSize = 150;
    const totalSteps = Math.ceil((scrollHeight - vp.height) / stepSize);

    console.log(`Total page height: ${scrollHeight}px. Steps to scroll: ${totalSteps} (step size: ${stepSize}px)`);

    let blankScreensDown = 0;

    for (let i = 0; i <= totalSteps; i++) {
      const scrollY = Math.min(i * stepSize, scrollHeight - vp.height);
      await page.evaluate((y) => window.scrollTo(0, y), scrollY);
      await new Promise(r => setTimeout(r, 25));

      const inViewCount = await page.evaluate((vh) => {
        const textElements = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, span, li, button, input, .fl-book-card, svg.ovs-tree, .ovs-stat'));
        const inView = textElements.filter(el => {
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
        return inView.length;
      }, vp.height);

      if (inViewCount === 0) {
        blankScreensDown++;
        console.warn(`[DOWN] Blank content at y=${scrollY}px!`);
      }
    }

    console.log(`[DOWN SCROLL COMPLETE] Blank screen occurrences: ${blankScreensDown} / ${totalSteps + 1}`);

    // Upward (Reverse) Scroll Test
    console.log(`Beginning Reverse Scroll Test from y=${scrollHeight - vp.height} to 0...`);
    let blankScreensUp = 0;

    for (let i = totalSteps; i >= 0; i--) {
      const scrollY = Math.min(i * stepSize, scrollHeight - vp.height);
      await page.evaluate((y) => window.scrollTo(0, y), scrollY);
      await new Promise(r => setTimeout(r, 25));

      const inViewCount = await page.evaluate((vh) => {
        const textElements = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, span, li, button, .fl-book-card, svg.ovs-tree, .ovs-stat'));
        const inView = textElements.filter(el => {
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
        return inView.length;
      }, vp.height);

      if (inViewCount === 0) {
        blankScreensUp++;
        console.warn(`[UP] Blank content at y=${scrollY}px!`);
      }
    }

    console.log(`[REVERSE SCROLL COMPLETE] Blank screen occurrences: ${blankScreensUp} / ${totalSteps + 1}`);

    // Section status audit
    const sectionAudit = await page.evaluate(() => {
      const ids = ['about', 'craft', 'services', 'technology-selection', 'work', 'process', 'project-confirmation', 'written-agreement', 'pricing', 'support', 'contact'];
      return ids.map(id => {
        const el = document.getElementById(id);
        if (!el) return { id, exists: false };
        const cs = window.getComputedStyle(el);
        return {
          id,
          exists: true,
          visibility: cs.visibility,
          opacity: cs.opacity,
          position: cs.position
        };
      });
    });

    results[vp.name] = {
      totalSteps,
      blankScreensDown,
      blankScreensUp,
      sectionAudit
    };

    await page.close();
  }

  await browser.close();
  previewServer.httpServer.close();
  console.log('\nFINAL AUDIT RESULTS SUMMARY:');
  console.log(JSON.stringify(results, null, 2));
}

runStepScrollAudit().catch(err => {
  console.error(err);
  process.exit(1);
});
