import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/modal_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function run() {
  const server = await createServer({ server: { port: 5204, hmr: false } });
  await server.listen();
  console.log('Modal theming test server running on port 5204');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const report = {};

  try {
    const themes = [
      { id: 'day_mode', scheme: 'light', sysMedia: 'dark' },
      { id: 'dark_mode', scheme: 'dark', sysMedia: 'light' }
    ];

    for (const th of themes) {
      console.log(`Auditing modal theming in ${th.id}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844 });
      await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: th.sysMedia }]);
      await page.goto('http://localhost:5204/', { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 600));

      await page.evaluate((scheme) => {
        document.querySelector('.ovs-root').setAttribute('data-scheme', scheme);
        document.documentElement.classList.toggle('dark', scheme === 'dark');
      }, th.scheme);
      await new Promise(r => setTimeout(r, 300));

      // 1. Open Client Auth Modal
      await page.evaluate(() => {
        // Trigger login modal
        const portalBtn = Array.from(document.querySelectorAll('button, a')).find(el => el.innerText && el.innerText.includes('Client Portal'));
        if (portalBtn) portalBtn.click();
      });
      await new Promise(r => setTimeout(r, 500));

      const authModalInfo = await page.evaluate(() => {
        const modal = document.querySelector('[role="dialog"], .fixed.inset-0');
        const modalCard = modal ? modal.querySelector('.bg-white, .dark\\:bg-slate-900, div[class*="rounded"]') : null;
        return {
          isOpen: Boolean(modal),
          parentIsOvsRoot: modal ? Boolean(modal.closest('.ovs-root')) : false,
          parentIsHtml: modal ? Boolean(modal.closest('html.dark')) : false,
          bgColor: modalCard ? window.getComputedStyle(modalCard).backgroundColor : null,
          color: modalCard ? window.getComputedStyle(modalCard).color : null
        };
      });

      const shotName = `auth_modal_${th.id}.png`;
      const p = path.join(QA_DIR, shotName);
      await page.screenshot({ path: p });
      saveArt(p, shotName);

      report[th.id] = {
        theme: th.scheme,
        authModal: authModalInfo,
        screenshot: shotName
      };

      await page.close();
    }

    fs.writeFileSync(path.join(QA_DIR, 'modal_theming_results.json'), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'modal_theming_results.json'), JSON.stringify(report, null, 2));
    console.log('Modal theming audit completed successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch(console.error);

