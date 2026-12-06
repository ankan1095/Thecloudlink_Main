import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/followup_comprehensive';

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function run() {
  const server = await preview({ preview: { port: 5285 } });
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true });

    const client = await page.target().createCDPSession();
    await client.send('Network.enable');
    await client.send('Network.setCacheDisabled', { cacheDisabled: true });
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8
    });

    console.log('--- MEASURING FINALE CROSSFADE ON THROTTLED 4G ---');
    await page.goto('http://localhost:5285/', { waitUntil: 'domcontentloaded' });

    // Scroll immediately to Finale
    await page.evaluate(() => {
      const fin = document.querySelector('.ovs-fin, [data-sec="finale"], #finale');
      if (fin) fin.scrollIntoView();
    });

    // 0.2s frame
    await new Promise(r => setTimeout(r, 200));
    const fin02 = await page.evaluate(() => {
      const img = document.querySelector('.ovs-fin img, [data-sec="finale"] img, #finale img');
      return {
        found: !!img,
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null,
        transition: img ? window.getComputedStyle(img).transition : null
      };
    });
    const shot02 = await page.screenshot();
    const file02 = 'crossfade_finale_4g_02s.png';
    fs.writeFileSync(path.join(QA_DIR, file02), shot02);
    saveArt(path.join(QA_DIR, file02), file02);

    // 1.0s frame
    await new Promise(r => setTimeout(r, 800));
    const fin10 = await page.evaluate(() => {
      const img = document.querySelector('.ovs-fin img, [data-sec="finale"] img, #finale img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shot10 = await page.screenshot();
    const file10 = 'crossfade_finale_4g_10s.png';
    fs.writeFileSync(path.join(QA_DIR, file10), shot10);
    saveArt(path.join(QA_DIR, file10), file10);

    // Wait for image to settle (with 8s timeout)
    await page.evaluate(async () => {
      const img = document.querySelector('.ovs-fin img, [data-sec="finale"] img, #finale img');
      if (img && !img.complete) {
        await Promise.race([
          new Promise(r => img.addEventListener('load', r, { once: true })),
          new Promise(r => setTimeout(r, 8000))
        ]);
      }
      await new Promise(r => setTimeout(r, 600));
    });

    const finSettled = await page.evaluate(() => {
      const img = document.querySelector('.ovs-fin img, [data-sec="finale"] img, #finale img');
      return {
        complete: img ? img.complete : null,
        opacity: img ? window.getComputedStyle(img).opacity : null
      };
    });
    const shotSettled = await page.screenshot();
    const fileSettled = 'crossfade_finale_4g_settled.png';
    fs.writeFileSync(path.join(QA_DIR, fileSettled), shotSettled);
    saveArt(path.join(QA_DIR, fileSettled), fileSettled);

    console.log('Finale 0.2s:', fin02);
    console.log('Finale 1.0s:', fin10);
    console.log('Finale Settled:', finSettled);

    // Update main report
    const mainReportPath = path.join(QA_DIR, 'followup_comprehensive_report.json');
    if (fs.existsSync(mainReportPath)) {
      const data = JSON.parse(fs.readFileSync(mainReportPath, 'utf8'));
      data.crossfadeHeroAndFinale.finale = {
        '0.2s': fin02,
        '1.0s': fin10,
        settled: finSettled,
        files: [file02, file10, fileSettled]
      };
      fs.writeFileSync(mainReportPath, JSON.stringify(data, null, 2));
      saveArt(mainReportPath, 'followup_comprehensive_report.json');
    }

  } finally {
    await browser.close();
    await server.httpServer.close();
  }
}

run().catch(console.error);
