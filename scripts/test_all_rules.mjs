import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testAllRules() {
  const server = await preview({ preview: { port: 5238 } });
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto('http://localhost:5238/');
  await new Promise(r => setTimeout(r, 600));

  const allRulesWithVis = await page.evaluate(() => {
    const list = [];
    for (let s of document.styleSheets) {
      try {
        function scan(r) {
          if (r.style && r.style.visibility) {
            list.push({ href: s.href ? s.href.split('/').pop() : 'inline', sel: r.selectorText, val: r.style.visibility });
          }
          if (r.cssRules) {
            for (let inner of r.cssRules) scan(inner);
          }
        }
        for (let r of s.cssRules) scan(r);
      } catch (e) {}
    }
    return list;
  });

  console.log('ALL CSS RULES IN THE DOCUMENT WITH VISIBILITY:', allRulesWithVis);
  await browser.close();
  await server.httpServer.close();
}
testAllRules().catch(console.error);

