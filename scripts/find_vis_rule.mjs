import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function findRule() {
  const server = await preview({ preview: { port: 5232 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5232/');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const books = document.querySelectorAll('.flagship-books-container [data-book-id], .fl-spine, [role="button"]');
    if (books[1]) books[1].click();
  });
  await new Promise(r => setTimeout(r, 600));

  const matched = await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Close detail view"]');
    const craft = document.querySelector('#craft');
    craft.style.visibility = 'hidden';

    // Walk up DOM tree and find where visibility changes
    const tree = [];
    let cur = btn;
    while (cur && cur !== document.body) {
      tree.push({
        tag: cur.tagName,
        id: cur.id,
        className: String(cur.className).slice(0, 40),
        computedVis: window.getComputedStyle(cur).visibility,
        inlineVis: cur.style.visibility
      });
      cur = cur.parentElement;
    }

    // Check all CSS rules
    const rules = [];
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule.selectorText && btn.matches(rule.selectorText)) {
            if (rule.style.visibility) {
              rules.push({ selector: rule.selectorText, visibility: rule.style.visibility });
            }
          }
        }
      } catch (e) {}
    }

    return { tree, rules };
  });

  console.log('DOM Hierarchy from button to body:', JSON.stringify(matched.tree, null, 2));
  console.log('Matching CSS rules with visibility:', matched.rules);

  await browser.close();
  await server.httpServer.close();
}

findRule().catch(console.error);

