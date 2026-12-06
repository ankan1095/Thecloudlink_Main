import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function cdpRules() {
  const server = await preview({ preview: { port: 5236 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5236/');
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

  const styles = await client.send('CSS.getMatchedStylesForNode', { nodeId: node.nodeId });

  console.log('--- ALL MATCHED SELECTORS FOR CLOSE BUTTON ---');
  for (const match of styles.matchedCSSRules) {
    console.log(match.rule.selectorList.text, '-> origin:', match.rule.origin);
  }

  // Also check inherited styles
  console.log('--- INHERITED STYLES ---');
  for (const inh of styles.inherited || []) {
    for (const match of inh.matchedCSSRules || []) {
      for (const prop of match.rule.style.cssProperties) {
        if (prop.name === 'visibility') {
          console.log('Inherited visibility rule:', match.rule.selectorList.text, prop.value);
        }
      }
    }
  }

  await browser.close();
  await server.httpServer.close();
}

cdpRules().catch(console.error);
