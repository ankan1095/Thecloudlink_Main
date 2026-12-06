import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testBtnCss() {
  const server = await preview({ preview: { port: 5239 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5239/');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const result = await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Close detail view"]');
    const craft = document.querySelector('#craft');
    craft.style.visibility = 'hidden';

    // Find any stylesheet rule that applies to btn and contains 'visibility'
    const matchingRulesWithVisibility = [];
    for (const sheet of document.styleSheets) {
      try {
        const rules = sheet.cssRules || [];
        for (const r of rules) {
          if (r.selectorText) {
            try {
              if (btn.matches(r.selectorText)) {
                if (r.style.visibility) {
                  matchingRulesWithVisibility.push({
                    sheet: sheet.href,
                    selector: r.selectorText,
                    visibility: r.style.visibility,
                    cssText: r.cssText
                  });
                }
              }
            } catch (e) {}
          }
          if (r.cssRules) {
            for (const sub of r.cssRules) {
              if (sub.selectorText) {
                try {
                  if (btn.matches(sub.selectorText)) {
                    if (sub.style.visibility) {
                      matchingRulesWithVisibility.push({
                        sheet: sheet.href,
                        selector: sub.selectorText,
                        visibility: sub.style.visibility,
                        cssText: sub.cssText
                      });
                    }
                  }
                } catch (e) {}
              }
            }
          }
        }
      } catch (e) {}
    }

    return {
      matchingRulesWithVisibility,
      btnVis: window.getComputedStyle(btn).visibility,
      parentVis: window.getComputedStyle(btn.parentElement).visibility
    };
  });

  console.log('Result:', JSON.stringify(result, null, 2));

  await browser.close();
  await server.httpServer.close();
}

testBtnCss().catch(console.error);

