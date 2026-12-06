import { startStaticServer } from './server-helper.js';
import puppeteer from 'puppeteer-core';

async function main() {
  const { url, close } = await startStaticServer();
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle0' });

  const rects = await page.evaluate(() => {
    const proc = document.getElementById('process');
    const ring = document.querySelector('.process-ring-section');
    const treeSec = document.querySelector('.ovs-process');
    const treeSvg = document.querySelector('.ovs-tree');
    return {
      proc: proc ? { top: proc.offsetTop, h: proc.offsetHeight } : null,
      ring: ring ? { top: ring.offsetTop, h: ring.offsetHeight } : null,
      treeSec: treeSec ? { top: treeSec.offsetTop, h: treeSec.offsetHeight } : null,
      treeSvg: treeSvg ? { top: treeSvg.getBoundingClientRect().top, h: treeSvg.getBoundingClientRect().height } : null
    };
  });
  console.log('DOM Positions on Desktop:', rects);

  const treeAbsoluteTop = rects.proc.top;
  console.log('Scrolling to treeAbsoluteTop:', treeAbsoluteTop);

  await page.evaluate((top) => window.scrollTo(0, top), treeAbsoluteTop);
  await new Promise(r => setTimeout(r, 600));

  const atTreeActualTop = await page.evaluate(() => {
    const tree = document.querySelector('.ovs-tree');
    const trunk = document.querySelector('[data-grow="0"]');
    const canopy = document.querySelector('[data-leaves="3"]');
    return {
      treeVisible: tree ? window.getComputedStyle(tree).display : null,
      trunkOffset: trunk ? trunk.style.strokeDashoffset : null,
      canopyScale: canopy && canopy.firstElementChild ? canopy.firstElementChild.style.transform : null,
      scrollY: window.scrollY
    };
  });
  console.log('At Tree Actual Top (scroll=' + treeAbsoluteTop + '):', atTreeActualTop);

  await page.evaluate((top) => window.scrollTo(0, top + 1500), treeAbsoluteTop);
  await new Promise(r => setTimeout(r, 600));
  const atTreeActualMid = await page.evaluate(() => {
    const trunk = document.querySelector('[data-grow="0"]');
    const canopy = document.querySelector('[data-leaves="3"]');
    return {
      trunkOffset: trunk ? trunk.style.strokeDashoffset : null,
      canopyScale: canopy && canopy.firstElementChild ? canopy.firstElementChild.style.transform : null,
      scrollY: window.scrollY
    };
  });
  console.log('At Tree Actual Mid (scroll=' + (treeAbsoluteTop + 1500) + '):', atTreeActualMid);

  await page.evaluate((top) => window.scrollTo(0, top + 3000), treeAbsoluteTop);
  await new Promise(r => setTimeout(r, 600));
  const atTreeActualEnd = await page.evaluate(() => {
    const trunk = document.querySelector('[data-grow="0"]');
    const canopy = document.querySelector('[data-leaves="3"]');
    return {
      trunkOffset: trunk ? trunk.style.strokeDashoffset : null,
      canopyScale: canopy && canopy.firstElementChild ? canopy.firstElementChild.style.transform : null,
      scrollY: window.scrollY
    };
  });
  console.log('At Tree Actual End (scroll=' + (treeAbsoluteTop + 3000) + '):', atTreeActualEnd);

  // Now test on mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle0' });
  const mobTree = await page.evaluate(() => {
    const treeCol = document.querySelector('.ovs-tree-col');
    const tree = document.querySelector('.ovs-tree');
    return {
      treeColDisplay: treeCol ? window.getComputedStyle(treeCol).display : 'null',
      treeDisplay: tree ? window.getComputedStyle(tree).display : 'null'
    };
  });
  console.log('Mobile Tree Displays:', mobTree);

  await browser.close();
  close();
}
main();
