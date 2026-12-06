import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function scanDeep() {
  const server = await preview({ preview: { port: 5248 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5248/');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const findings = await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Close detail view"]');
    const matched = [];

    function checkCSSRule(rule) {
      if (rule.cssText && rule.cssText.includes('visibility')) {
        matched.push({
          type: rule.constructor.name,
          cssText: rule.cssText
        });
      }
      if (rule.cssRules) {
        for (let r of rule.cssRules) checkCSSRule(r);
      }
    }

    for (let sheet of document.styleSheets) {
      try {
        for (let r of sheet.cssRules) checkCSSRule(r);
      } catch (e) {}
    }

    return matched;
  });

  console.log('Deep findings with visibility:');
  for (const f of findings) {
    console.log(f.type, '->', f.cssText);
  }

  await browser.close();
  await server.httpServer.close();
}

scanDeep().catch(console.error);
