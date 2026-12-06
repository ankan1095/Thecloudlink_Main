import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/hero_telemetry_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

async function run() {
  const server = await createServer({ server: { port: 5203, hmr: false } });
  await server.listen();
  console.log('Hero telemetry server running on port 5203');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const report = {};

  try {
    const viewports = [
      { name: 'Samsung Galaxy A (360x800)', w: 360, h: 800, key: '360x800' },
      { name: 'iPhone 14 (390x844)', w: 390, h: 844, key: '390x844' }
    ];

    for (const vp of viewports) {
      console.log(`\nMeasuring Hero Settled Telemetry for ${vp.name}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: vp.w, height: vp.h, isMobile: true, hasTouch: true });
      await page.goto('http://localhost:5203/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      const heroMetrics = await page.evaluate(() => {
        const hero = document.querySelector('.ovs-hero');
        const vh = window.innerHeight;
        // Mobile scrub range is 0.45 * vh
        const travel = Math.round(vh * 0.45);
        return { vh, travel };
      });

      const STEPS = 10;
      const stepDist = heroMetrics.travel / STEPS;
      const forwardRows = [];
      const reverseRows = [];

      // Forward scrub
      for (let s = 0; s <= STEPS; s++) {
        const y = Math.round(s * stepDist);
        await page.evaluate(targetY => window.scrollTo(0, targetY), y);
        await new Promise(r => setTimeout(r, 1600));

        const sample = await page.evaluate((currY, totalTravel) => {
          const zoom = document.querySelector('.ovs-hero .ovs-zoom');
          const copy = document.querySelector('.ovs-hero .ovs-copy');
          const csZoom = window.getComputedStyle(zoom);
          const csCopy = window.getComputedStyle(copy);

          const tr = csZoom.transform;
          let scale = 1;
          let rotateDeg = 0;
          if (tr && tr !== 'none') {
            const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
            scale = Math.sqrt(vals[0]*vals[0] + vals[1]*vals[1]);
            rotateDeg = Math.round(Math.atan2(vals[1], vals[0]) * (180 / Math.PI) * 10) / 10;
          }

          const copyOpacity = parseFloat(csCopy.opacity);
          const copyVis = csCopy.visibility;
          const prog = Math.min(1.0, Math.round((currY / totalTravel) * 1000) / 1000);

          return {
            step: Math.round((currY / totalTravel) * 10),
            scrollY: currY,
            progress: prog,
            scale: Math.round(scale * 1000) / 1000,
            rotate: rotateDeg + '°',
            copyOpacity: Math.round(copyOpacity * 1000) / 1000,
            copyVis
          };
        }, y, heroMetrics.travel);

        forwardRows.push(sample);
      }

      // Reverse scrub
      for (let s = STEPS; s >= 0; s--) {
        const y = Math.round(s * stepDist);
        await page.evaluate(targetY => window.scrollTo(0, targetY), y);
        await new Promise(r => setTimeout(r, 1600));

        const sample = await page.evaluate((currY, totalTravel) => {
          const zoom = document.querySelector('.ovs-hero .ovs-zoom');
          const copy = document.querySelector('.ovs-hero .ovs-copy');
          const csZoom = window.getComputedStyle(zoom);
          const csCopy = window.getComputedStyle(copy);

          const tr = csZoom.transform;
          let scale = 1;
          let rotateDeg = 0;
          if (tr && tr !== 'none') {
            const vals = tr.split('(')[1].split(')')[0].split(',').map(parseFloat);
            scale = Math.sqrt(vals[0]*vals[0] + vals[1]*vals[1]);
            rotateDeg = Math.round(Math.atan2(vals[1], vals[0]) * (180 / Math.PI) * 10) / 10;
          }

          const copyOpacity = parseFloat(csCopy.opacity);
          const copyVis = csCopy.visibility;
          const prog = Math.min(1.0, Math.round((currY / totalTravel) * 1000) / 1000);

          return {
            step: Math.round((currY / totalTravel) * 10),
            scrollY: currY,
            progress: prog,
            scale: Math.round(scale * 1000) / 1000,
            rotate: rotateDeg + '°',
            copyOpacity: Math.round(copyOpacity * 1000) / 1000,
            copyVis
          };
        }, y, heroMetrics.travel);

        reverseRows.unshift(sample);
      }

      report[vp.key] = {
        name: vp.name,
        travel: heroMetrics.travel,
        forward: forwardRows,
        reverse: reverseRows
      };

      await page.close();
    }

    fs.writeFileSync(path.join(QA_DIR, 'hero_telemetry_results.json'), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'hero_telemetry_results.json'), JSON.stringify(report, null, 2));
    console.log('Hero settled telemetry completed successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);

