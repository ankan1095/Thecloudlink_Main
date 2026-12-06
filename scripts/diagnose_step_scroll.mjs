import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

async function diagnose() {
  const server = await createServer({
    server: { port: 4210 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4210');

  const outDir = path.resolve('qa/diagnosis_evidence');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const vWidth = 360;
  const vHeight = 800;
  await page.setViewport({ width: vWidth, height: vHeight, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4210', { waitUntil: 'networkidle2' });

  const scrollMax = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log(`Document scroll height: ${scrollMax}px, viewport: ${vWidth}x${vHeight}`);

  const stepSize = 150;
  const scrollResults = [];
  const blankScrolls = [];

  // 1. Forward Scroll Diagnosis (0 to scrollMax)
  for (let y = 0; y <= scrollMax; y += stepSize) {
    await page.evaluate((currY) => window.scrollTo(0, currY), y);
    await new Promise(r => setTimeout(r, 60)); // allow GSAP/ScrollTrigger & layout to update

    const stepData = await page.evaluate((currY, vh, vw) => {
      // Sample 3x3 grid points across viewport to see if any real content is visible
      const samplePoints = [
        [vw * 0.5, vh * 0.2],
        [vw * 0.5, vh * 0.5],
        [vw * 0.5, vh * 0.8],
        [vw * 0.2, vh * 0.5],
        [vw * 0.8, vh * 0.5]
      ];

      const sampledTags = samplePoints.map(([x, y]) => {
        const el = document.elementFromPoint(x, y);
        if (!el) return 'null';
        return {
          tag: el.tagName,
          id: el.id,
          cls: el.className?.toString?.().slice(0, 30),
          isBackdrop: el.classList?.contains('ovs-fixed-backdrop') || el.id === 'root' || el.tagName === 'BODY' || el.tagName === 'HTML'
        };
      });

      // Find all visible text/headings/buttons/cards in viewport
      const elements = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, button, a, .stack-card, .ovs-plan, .ovs-step, .ovs-card'));
      const inViewport = [];
      let maxContentBottom = 0;
      let minContentTop = vh;

      elements.forEach(el => {
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        const isVisible = style.visibility !== 'hidden' && style.display !== 'none' && parseFloat(style.opacity) > 0.05;
        // Check if inside viewport
        if (isVisible && rect.bottom > 10 && rect.top < vh - 10) {
          inViewport.push({
            tag: el.tagName,
            text: el.innerText ? el.innerText.slice(0, 35).replace(/\n/g, ' ') : '',
            top: Math.round(rect.top),
            bottom: Math.round(rect.bottom),
            height: Math.round(rect.height),
            opacity: style.opacity,
            visibility: style.visibility
          });
          if (rect.top < minContentTop) minContentTop = rect.top;
          if (rect.bottom > maxContentBottom) maxContentBottom = rect.bottom;
        }
      });

      // Hero text visibility
      const heroCopy = document.querySelector('.ovs-copy');
      const heroCopyStyle = heroCopy ? window.getComputedStyle(heroCopy) : null;

      // Cards status
      const cards = Array.from(document.querySelectorAll('.stack-card, #process'));
      const cardStates = cards.map(c => {
        const rect = c.getBoundingClientRect();
        const cs = window.getComputedStyle(c);
        return {
          id: c.id,
          top: Math.round(rect.top),
          bottom: Math.round(rect.bottom),
          height: Math.round(rect.height),
          pos: cs.position,
          stickyTop: cs.top,
          visibility: cs.visibility,
          opacity: cs.opacity
        };
      });

      const hasContent = inViewport.length > 0;

      return {
        y: currY,
        hasContent,
        contentCount: inViewport.length,
        inViewportSample: inViewport.slice(0, 5),
        sampledTags,
        allPointsBackdrop: sampledTags.every(p => p.isBackdrop),
        heroCopyOpacity: heroCopyStyle ? heroCopyStyle.opacity : null,
        heroCopyVisibility: heroCopyStyle ? heroCopyStyle.visibility : null,
        cardsInView: cardStates.filter(c => c.top < vh && c.bottom > 0)
      };
    }, y, vHeight, vWidth);

    scrollResults.push(stepData);

    if (!stepData.hasContent || stepData.allPointsBackdrop) {
      blankScrolls.push(stepData);
      // Take screenshot of blank position
      if (blankScrolls.length <= 10) {
        await page.screenshot({ path: path.join(outDir, `blank_y${y}.png`) });
      }
    }

    // Capture specific overlap points mentioned in prompt (around 0:04, 0:44)
    if (y === 600 || y === 750 || y === 900 || y === 1200 || y === 2400 || y === 3600) {
      await page.screenshot({ path: path.join(outDir, `audit_y${y}.png`) });
    }
  }

  fs.writeFileSync(path.join(outDir, 'diagnose_report.json'), JSON.stringify({
    totalSteps: scrollResults.length,
    blankCount: blankScrolls.length,
    blankScrolls: blankScrolls.map(b => ({
      y: b.y,
      cardsInView: b.cardsInView,
      sampledTags: b.sampledTags
    }))
  }, null, 2));

  console.log(`\nDIAGNOSIS COMPLETE:`);
  console.log(`Total Scroll Steps (150px): ${scrollResults.length}`);
  console.log(`Blank Steps Detected: ${blankScrolls.length}`);
  if (blankScrolls.length > 0) {
    console.log('Sample Blank Positions (Y in px):', blankScrolls.slice(0, 10).map(b => b.y));
  }

  await browser.close();
  await server.close();
}

diagnose().catch(console.error);

