import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function measureCold4G() {
  const server = await preview({ preview: { port: 5228 } });
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  const tests = [
    { name: 'mobile', width: 390, height: 844, isMobile: true },
    { name: 'desktop', width: 1440, height: 900, isMobile: false }
  ];

  for (const t of tests) {
    const page = await browser.newPage();
    await page.setViewport({ width: t.width, height: t.height, isMobile: t.isMobile });

    const client = await page.target().createCDPSession();
    await client.send('Network.enable');
    await client.send('Network.setCacheDisabled', { cacheDisabled: true });
    // Throttling 4G: 1.6 Mbps download (200 KB/s), 750 kbps upload (93.75 KB/s), 150ms latency
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8, // 204,800 bytes/sec
      uploadThroughput: (750 * 1024) / 8
    });

    const timing = {
      navStart: 0,
      fcp: null,
      imgReqStart: null,
      imgResponseEnd: null,
      imgDecodedTime: null,
      imgPaintTime: null,
      fileSize: 0,
      url: ''
    };

    page.on('response', async res => {
      const url = res.url();
      if (url.includes('canopy-hero')) {
        timing.url = url.split('/').pop();
        try {
          const buf = await res.buffer();
          timing.fileSize = buf.length;
        } catch (e) {}
      }
    });

    await page.evaluateOnNewDocument(() => {
      window.__fcp = null;
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            window.__fcp = entry.startTime;
          }
        }
      }).observe({ type: 'paint', buffered: true });
    });

    const startMs = Date.now();
    await page.goto('http://localhost:5228/', { waitUntil: 'load' });

    // Wait until img is loaded & painted
    const clientTiming = await page.evaluate(async () => {
      const img = document.querySelector('.ovs-hero .ovs-zoom img');
      if (!img) return { error: 'No hero img' };
      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      }
      // Wait 2 rAFs for paint
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      const entries = performance.getEntriesByType('resource');
      const imgEntry = entries.find(e => e.name.includes('canopy-hero'));

      return {
        fcp: window.__fcp ? Math.round(window.__fcp) : null,
        imgResStart: imgEntry ? Math.round(imgEntry.requestStart) : null,
        imgResEnd: imgEntry ? Math.round(imgEntry.responseEnd) : null,
        imgDuration: imgEntry ? Math.round(imgEntry.duration) : null,
        imgTransfer: imgEntry ? imgEntry.transferSize : null
      };
    });

    const totalTimeMs = Date.now() - startMs;
    console.log(`[Cold 4G ${t.name}]:`, {
      asset: timing.url,
      fileBytes: timing.fileSize,
      fcpMs: clientTiming.fcp,
      imgResStart: clientTiming.imgResStart,
      imgResEnd: clientTiming.imgResEnd,
      imgDuration: clientTiming.imgDuration,
      totalTimeMs
    });

    await page.close();
  }

  await browser.close();
  await server.httpServer.close();
}

measureCold4G().catch(console.error);

