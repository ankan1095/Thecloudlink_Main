import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SECTIONS = [
  { name: 'hero', selector: '.ovs-hero' },
  { name: 'About', selector: '#about' },
  { name: 'Core Areas', selector: '#craft' },
  { name: 'End-to-End', selector: '#services' },
  { name: 'Our Work', selector: '#work' },
  { name: 'Privacy', selector: '#privacy' },
  { name: 'Process', selector: '#process' },
  { name: 'Project Confirmation', selector: '#project-confirmation' },
  { name: 'Vertex', selector: '#progress' },
  { name: 'quote', selector: '#quotes' },
  { name: 'Pricing', selector: '#pricing' },
  { name: 'Payment', selector: '#payment-structure' },
  { name: 'Support', selector: '#support' },
  { name: 'Critical Incidents', selector: '#emergency' },
  { name: 'FAQ', selector: '#faq' },
  { name: 'Contact', selector: '#contact' },
  { name: 'tree CTA', selector: '[data-fin="true"]:has(.ovs-fin)' },
  { name: 'footer', selector: '.ovs-foot' }
];

const VIEWPORTS = [360, 390, 768, 1024, 1440];

export async function runLayoutCheck() {
  const { url, close: closeServer } = await startStaticServer();

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu-rasterization']
  });

  const page = await browser.newPage();
  const summaryResults = [];
  const filterAndTransformCounts = [];

  for (const width of VIEWPORTS) {
    await page.setViewport({
      width,
      height: 844,
      deviceScaleFactor: width === 390 ? 3 : 1,
      isMobile: width === 390,
      hasTouch: width === 390
    });

    await page.goto(url, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    for (const sec of SECTIONS) {
      const sectionData = await page.evaluate((s, w) => {
        let el = document.querySelector(s.selector);
        if (!el && s.selector.includes('#craft')) {
          el = document.querySelector('.flagship-books-container') || document.querySelector('#craft');
        }
        if (!el) {
          return { section: s.name, width: w, overflowCount: 0, textOverlapCount: 0, headingUnderNav: 'No', overflows: [], overlaps: [] };
        }

        // Helper to generate precise CSS selector
        const getSelector = (node) => {
          if (!node || node === document.body) return 'body';
          const tag = node.tagName.toLowerCase();
          const id = node.id ? `#${node.id}` : '';
          const cls = node.className && typeof node.className === 'string'
            ? '.' + node.className.trim().split(/\s+/).filter(c => c && !c.includes(':')).slice(0, 2).join('.')
            : '';
          return `${tag}${id}${cls}`;
        };

        // Scroll into view & settle
        el.scrollIntoView({ behavior: 'instant', block: 'start' });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();

        const nav = document.querySelector('.ovs-nav-in') || document.querySelector('.ovs-nav') || document.querySelector('nav');
        const navBottom = nav ? nav.getBoundingClientRect().bottom : 52;

        // (1) Check horizontal overflow beyond viewport width
        // EXCLUDE intentional horizontal scrollers (e.g. .ovs-work-track, carousel, code blocks, svg)
        const overflows = [];
        const allInside = el.querySelectorAll('*');

        for (const child of allInside) {
          // Check if child is inside an intentional horizontal scroll container
          let parent = child.parentElement;
          let isInsideScroller = false;
          let isInsideClipped = false;
          while (parent && parent !== el) {
            const pStyle = window.getComputedStyle(parent);
            if (pStyle.overflowX === 'auto' || pStyle.overflowX === 'scroll' || parent.classList.contains('ovs-work-track') || parent.classList.contains('ovs-work-carousel')) {
              isInsideScroller = true;
              break;
            }
            if (pStyle.overflow === 'hidden' || pStyle.overflowX === 'hidden' || pStyle.overflow === 'clip' || pStyle.overflowX === 'clip' || parent.classList.contains('ovs-canopy') || parent.classList.contains('ovs-falls') || parent.classList.contains('ovs-window')) {
              isInsideClipped = true;
              break;
            }
            parent = parent.parentElement;
          }
          if (isInsideScroller || isInsideClipped) continue;

          // Check if child itself has intentional overflow-x
          const childStyle = window.getComputedStyle(child);
          if (childStyle.overflowX === 'auto' || childStyle.overflowX === 'scroll') continue;

          const r = child.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            if (r.right > window.innerWidth + 3) {
              const sel = getSelector(child);
              overflows.push(`${sel} (right: ${Math.round(r.right)}px > ${window.innerWidth}px)`);
            }
          }
        }

        // (2) Check pairs of visible text elements whose boxes overlap WITHIN this section
        const overlaps = [];
        const textElements = Array.from(el.querySelectorAll('h1, h2, h3, h4, h5, h6, p, a, label, li, span'))
          .filter(t => {
            if (!t.innerText || !t.innerText.trim()) return false;
            const r = t.getBoundingClientRect();
            // Visible on screen and inside this section
            if (r.width <= 0 || r.height <= 0 || r.bottom <= 0 || r.top >= window.innerHeight) return false;

            // Must be genuinely visible (not opacity 0, visibility hidden, or in collapsed accordion)
            let curr = t;
            while (curr && curr !== el) {
              const cs = window.getComputedStyle(curr);
              if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') {
                return false;
              }
              if ((cs.overflow === 'hidden' || cs.overflowY === 'hidden' || cs.overflow === 'clip') && curr.offsetHeight === 0) {
                return false;
              }
              curr = curr.parentElement;
            }
            return true;
          });

        for (let i = 0; i < textElements.length; i++) {
          for (let j = i + 1; j < textElements.length; j++) {
            const elA = textElements[i];
            const elB = textElements[j];
            if (elA.contains(elB) || elB.contains(elA)) continue;

            const rA = elA.getBoundingClientRect();
            const rB = elB.getBoundingClientRect();

            const left = Math.max(rA.left, rB.left);
            const right = Math.min(rA.right, rB.right);
            const top = Math.max(rA.top, rB.top);
            const bottom = Math.min(rA.bottom, rB.bottom);

            if (right > left + 6 && bottom > top + 6) {
              const area = (right - left) * (bottom - top);
              if (area > 40) {
                const selA = getSelector(elA);
                const selB = getSelector(elB);
                const txtA = (elA.innerText || '').slice(0, 16).replace(/\n/g, ' ');
                const txtB = (elB.innerText || '').slice(0, 16).replace(/\n/g, ' ');
                overlaps.push(`${selA} ("${txtA}") & ${selB} ("${txtB}") [${Math.round(area)}px²]`);
              }
            }
          }
        }

        // (3) Headings under navbar test:
        // Scroll EACH heading directly to its settled position and verify if top is under navBottom
        const headings = el.querySelectorAll('h1, h2, h3, h4, .ovs-h1, .ovs-h2, .ovs-fin-h, #ovsr0pr');
        let headingUnder = false;
        let headingReport = 'No';

        for (const h of headings) {
          if (!h.offsetParent && h.offsetHeight === 0) continue;
          
          // Scroll heading into view to test where browser settles it
          h.scrollIntoView({ behavior: 'instant', block: 'start' });
          const r = h.getBoundingClientRect();

          // Check if top sits behind the navbar
          if (r.top < navBottom - 2 && r.bottom > 0) {
            headingUnder = true;
            const sel = getSelector(h);
            const txt = (h.innerText || '').slice(0, 24).replace(/\n/g, ' ');
            headingReport = `YES: ${sel} "${txt}" sits at ${Math.round(r.top)}px (navbar extends to ${Math.round(navBottom)}px)`;
            break;
          }
        }

        // Return section results
        return {
          section: s.name,
          width: w,
          overflowCount: overflows.length,
          overflowSamples: overflows.slice(0, 10),
          textOverlapCount: overlaps.length,
          overlapSamples: overlaps.slice(0, 10),
          headingUnderNav: headingReport
        };
      }, sec, width);

      summaryResults.push(sectionData);
    }
  }

  // Count Backdrop-Filter, SVG Filter, Will-Change, and 3D Transforms per section at 390
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3 });
  await page.goto(url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  for (const sec of SECTIONS) {
    const counts = await page.evaluate((s) => {
      let el = document.querySelector(s.selector);
      if (!el && s.selector.includes('#craft')) {
        el = document.querySelector('.flagship-books-container') || document.querySelector('#craft');
      }
      if (!el) return { section: s.name, backdropFilters: 0, svgFilters: 0, willChange: 0, transform3D: 0 };

      let bfCount = 0;
      let svgFilterCount = 0;
      let willChangeCount = 0;
      let transform3DCount = 0;

      const all = el.querySelectorAll('*');
      for (const item of all) {
        const style = window.getComputedStyle(item);
        const bf = style.backdropFilter || style.webkitBackdropFilter;
        if (bf && bf !== 'none') {
          bfCount++;
        }
        const f = style.filter;
        if (f && f.includes('url(')) {
          svgFilterCount++;
        }
        if (style.willChange && style.willChange !== 'auto') {
          willChangeCount++;
        }
        if (style.transform && (style.transform.includes('matrix3d') || style.transform.includes('translate3d') || style.transform.includes('rotate3d'))) {
          transform3DCount++;
        }
      }

      const svgFilters = el.querySelectorAll('filter');
      svgFilterCount += svgFilters.length;

      return {
        section: s.name,
        backdropFilters: bfCount,
        svgFilters: svgFilterCount,
        willChange: willChangeCount,
        transform3D: transform3DCount
      };
    }, sec);

    filterAndTransformCounts.push(counts);
  }

  await browser.close();
  await closeServer();
  try { fs.rmSync(tempProfileDir, { recursive: true, force: true }); } catch (_) {}

  return { summaryResults, filterAndTransformCounts };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Running layout audit & filter/transform counters...');
  runLayoutCheck().then(({ summaryResults, filterAndTransformCounts }) => {
    console.log('\n=== FAIR LAYOUT AUDIT RESULTS ===');
    console.table(summaryResults.map(r => ({
      Section: r.section,
      Viewport: r.width,
      Overflows: r.overflowCount,
      TextOverlaps: r.textOverlapCount,
      HeadingUnderNav: r.headingUnderNav.startsWith('YES') ? 'YES' : 'No'
    })));

    console.log('\n=== HEADINGS CUT UNDER NAVBAR DETAILS ===');
    summaryResults.filter(r => r.headingUnderNav.startsWith('YES')).forEach(r => {
      console.log(`[${r.width}px] ${r.section}: ${r.headingUnderNav}`);
    });

    console.log('\n=== TOP OVERFLOWS (Sample) ===');
    summaryResults.filter(r => r.overflowCount > 0 && r.width === 390).forEach(r => {
      console.log(`\n[${r.section} @ 390px] Overflows (${r.overflowCount}):`);
      r.overflowSamples.forEach(o => console.log('  - ' + o));
    });

    console.log('\n=== TOP TEXT OVERLAPS (Sample) ===');
    summaryResults.filter(r => r.textOverlapCount > 0 && r.width === 390).forEach(r => {
      console.log(`\n[${r.section} @ 390px] Text Overlaps (${r.textOverlapCount}):`);
      r.overlapSamples.forEach(o => console.log('  - ' + o));
    });

    console.log('\n=== FILTER & 3D TRANSFORM COUNTS (At 390px) ===');
    console.table(filterAndTransformCounts);
  }).catch(err => {
    console.error(err);
    process.exit(1);
  });
}
