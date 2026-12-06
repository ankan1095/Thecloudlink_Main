import fs from 'fs';
import path from 'path';
import os from 'os';
import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

async function verify() {
  const { url, close: closeServer } = await startStaticServer();
  const tempProfileDir = path.join(os.tmpdir(), 'pup_phrase_' + Date.now() + '_' + Math.random().toString(36).slice(2));
  if (!fs.existsSync(tempProfileDir)) fs.mkdirSync(tempProfileDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    userDataDir: tempProfileDir,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const widths = [360, 390];
  const phrases = ["Built Around", "Tailored For", "Customized For", "Engineered For"];

  const results = [];

  for (const w of widths) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: 800, deviceScaleFactor: 3 });
    await page.goto(url, { waitUntil: 'networkidle0' });

    for (let pIdx = 0; pIdx < phrases.length; pIdx++) {
      const phrase = phrases[pIdx];
      const measurement = await page.evaluate((idx) => {
        const phrasesEls = document.querySelectorAll('.ovs-morph-phrase:not([aria-hidden="true"] *)');
        const slot = document.querySelector('.ovs-morph-slot');
        const tail = document.querySelector('.ovs-hero-tail');
        const desc = document.querySelector('.ovs-hero-desc');
        const aboutP = document.querySelector('#about p');

        // Force this phrase visible for testing
        phrasesEls.forEach((el, i) => {
          el.style.opacity = (i === idx) ? '1' : '0';
          el.style.transform = (i === idx) ? 'translateY(0)' : 'translateY(6px)';
        });

        const activeEl = phrasesEls[idx];
        const activeRect = activeEl ? activeEl.getBoundingClientRect() : null;
        const tailRect = tail ? tail.getBoundingClientRect() : null;
        const descStyle = desc ? window.getComputedStyle(desc) : null;
        const aboutPStyle = aboutP ? window.getComputedStyle(aboutP) : null;

        const isWrapped = tailRect && activeRect && (tailRect.top >= activeRect.bottom - 2);
        const gap = isWrapped 
          ? (tailRect.top - activeRect.bottom) 
          : (tailRect.left - activeRect.right);

        const touches = gap <= 0;

        return {
          isWrapped,
          gapPx: gap,
          touches,
          descBg: descStyle ? descStyle.backgroundColor : null,
          descPadding: descStyle ? descStyle.padding : null,
          aboutOpacity: aboutPStyle ? aboutPStyle.opacity : null
        };
      }, pIdx);

      results.push({
        width: `${w}px`,
        phrase,
        layout: measurement.isWrapped ? 'Wrapped (Vertical)' : 'Inline (Horizontal)',
        gapPx: `${measurement.gapPx.toFixed(2)}px`,
        touches: measurement.touches ? 'YES (FAIL)' : 'NO (PASS)',
        descPanelBg: measurement.descPanelBg || measurement.descBg,
        aboutParagraphOpacity: measurement.aboutOpacity
      });
    }

    await page.close();
  }

  await browser.close();
  closeServer();

  try {
    fs.rmSync(tempProfileDir, { recursive: true, force: true });
  } catch (e) {}

  console.table(results);
}

verify().catch((err) => {
  console.error(err);
  process.exit(1);
});
