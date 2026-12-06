import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function check() {
  const server = await preview({ preview: { port: 5237 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5237/');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const client = await page.target().createCDPSession();
  await client.send('DOM.enable');
  await client.send('CSS.enable');

  const doc = await client.send('DOM.getDocument');
  const node = await client.send('DOM.querySelector', {
    nodeId: doc.root.nodeId,
    selector: 'button[aria-label="Close detail view"]'
  });

  // Set #craft visibility = hidden
  await page.evaluate(() => {
    document.querySelector('#craft').style.visibility = 'hidden';
  });

  const computed = await client.send('CSS.getComputedStyleForNode', { nodeId: node.nodeId });
  const vis = computed.computedStyle.find(p => p.name === 'visibility');
  console.log('CDP Computed visibility of Close button:', vis);

  await browser.close();
  await server.httpServer.close();
}
check().catch(console.error);

