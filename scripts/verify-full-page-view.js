import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const verificationDir = path.join(rootDir, 'qa', 'full_page_verification');

const SECTIONS_TO_CHECK = [
  { id: 'about', name: 'About', bottomSelector: '#about .ovs-stats' },
  { id: 'craft', name: 'Core Areas', bottomSelector: '#craft .fl-gallery' },
  { id: 'services', name: 'Services', bottomSelector: '#services .ovs-faq-list > *:last-child, #services .ovs-service-item:last-child, #services .ovs-acc-item:last-child' },
  { id: 'technology-selection', name: 'Tech Selection', bottomSelector: '#technology-selection *:last-child' },
  { id: 'work', name: 'Our Work', bottomSelector: '#work .ovs-card-next, #work .ovs-work-controls' },
  { id: 'privacy', name: 'Privacy', bottomSelector: '#privacy *:last-child' },
  { id: 'process', name: 'Process', bottomSelector: '#process *:last-child' },
  { id: 'project-confirmation', name: 'PreDev Process', bottomSelector: '#project-confirmation *:last-child' },
  { id: 'daily-progress', name: 'Daily Progress', bottomSelector: '#daily-progress *:last-child' },
  { id: 'progress', name: 'Live Progress', bottomSelector: '#progress *:last-child' },
  { id: 'pricing', name: 'Pricing', bottomSelector: '#pricing .ovs-plans' },
  { id: 'support', name: 'Support', bottomSelector: '#support *:last-child' },
  { id: 'faq', name: 'FAQ', bottomSelector: '#faq .ovs-faq-list > *:last-child, #faq .ovs-acc-item:last-child' },
  { id: 'contact', name: 'Contact', bottomSelector: '#contact form button, #contact .ovs-contact-submit-btn' },
  { id: 'footer', name: 'Footer', bottomSelector: '.ovs-foot-btm' }
];

async function runVerification() {
  if (!fs.existsSync(verificationDir)) fs.mkdirSync(verificationDir, { recursive: true });
  const { url, close: closeServer } = await startStaticServer();

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu-rasterization']
  });

  const page = await browser.newPage();

  // 1. DESKTOP VERIFICATION (1440x900 and 1920x1020)
  console.log('=== (1) DESKTOP VERIFICATION ===');
  for (const dim of [{ width: 1440, height: 900 }, { width: 1920, height: 1020 }]) {
    console.log(`\nTesting Desktop ${dim.width}x${dim.height}...`);
    await page.setViewport({ width: dim.width, height: dim.height });
    await page.goto(url, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    for (const sec of SECTIONS_TO_CHECK) {
      const exists = await page.evaluate((id) => !!document.getElementById(id) || !!document.querySelector(id), sec.id);
      if (!exists) continue;

      // Scroll to section
      const targetY = await page.evaluate((id) => {
        const el = document.getElementById(id) || document.querySelector(id);
        return el ? window.pageYOffset + el.getBoundingClientRect().top : 0;
      }, sec.id);

      const secHeight = await page.evaluate((id) => {
        const el = document.getElementById(id) || document.querySelector(id);
        return el ? el.offsetHeight : 0;
      }, sec.id);

      let topSeen = false;
      let bottomSeen = false;

      // Step scroll through the entire section
      for (let y = Math.max(0, targetY - 100); y <= targetY + secHeight + 200; y += 120) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        const visibility = await page.evaluate((id, bSel) => {
          const el = document.getElementById(id) || document.querySelector(id);
          if (!el) return { top: false, bottom: false };
          const rect = el.getBoundingClientRect();
          const topVis = rect.top >= 0 && rect.top < window.innerHeight;

          let bottomVis = false;
          const bEl = bSel ? el.querySelector(bSel) : null;
          if (bEl) {
            const bRect = bEl.getBoundingClientRect();
            bottomVis = bRect.top < window.innerHeight && bRect.bottom > 0;
          } else {
            bottomVis = rect.bottom <= window.innerHeight && rect.bottom > 0;
          }

          return { top: topVis, bottom: bottomVis };
        }, sec.id, sec.bottomSelector);

        if (visibility.top) topSeen = true;
        if (visibility.bottom) bottomSeen = true;
      }

      console.log(`[Desktop ${dim.width}] Section ${sec.name.padEnd(16)} -> Top Seen: ${topSeen ? 'YES' : 'NO'}, Bottom Seen: ${bottomSeen ? 'YES' : 'NO'}`);

      // Capture screenshot at bottom docked position
      await page.evaluate((id) => {
        const el = document.getElementById(id) || document.querySelector(id);
        if (el) {
          const vh = window.innerHeight;
          const offsetTop = el.offsetTop;
          const cardH = el.offsetHeight;
          const targetTop = vh - cardH - 16;
          window.scrollTo(0, offsetTop - targetTop);
        }
      }, sec.id);
      await new Promise(r => setTimeout(r, 100));
      const shotPath = path.join(verificationDir, `desk_${dim.width}_${sec.id}_docked.png`);
      await page.screenshot({ path: shotPath });
    }
  }

  // 2. MOBILE VERIFICATION (390x844)
  console.log('\n=== (2) MOBILE VERIFICATION (390x844) ===');
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  // Check card positions on mobile (must be position: relative, top: auto)
  const mobileCardStyles = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.stack-card'));
    return cards.map(c => {
      const s = window.getComputedStyle(c);
      return {
        id: c.id,
        position: s.position,
        top: s.top,
        transform: s.transform,
        overflowX: c.scrollWidth > c.clientWidth
      };
    });
  });

  const relativeCount = mobileCardStyles.filter(c => c.position === 'relative').length;
  console.log(`Mobile cards with position: relative -> ${relativeCount} / ${mobileCardStyles.length}`);

  // Test full visibility and check for overlapping cards on mobile
  let overlapViolations = 0;
  const mobileSectionReports = [];

  for (const sec of SECTIONS_TO_CHECK) {
    const exists = await page.evaluate((id) => !!document.getElementById(id) || !!document.querySelector(id), sec.id);
    if (!exists) continue;

    const targetY = await page.evaluate((id) => {
      const el = document.getElementById(id) || document.querySelector(id);
      return el ? window.pageYOffset + el.getBoundingClientRect().top : 0;
    }, sec.id);

    const secHeight = await page.evaluate((id) => {
      const el = document.getElementById(id) || document.querySelector(id);
      return el ? el.offsetHeight : 0;
    }, sec.id);

    let topSeen = false;
    let bottomSeen = false;

    // Step scroll
    for (let y = Math.max(0, targetY - 50); y <= targetY + secHeight + 100; y += 150) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      const res = await page.evaluate((id, bSel) => {
        const el = document.getElementById(id) || document.querySelector(id);
        if (!el) return { top: false, bottom: false, visibleCards: 0 };
        const rect = el.getBoundingClientRect();
        const topVis = rect.top >= 0 && rect.top < window.innerHeight;

        let bottomVis = false;
        const bEl = bSel ? el.querySelector(bSel) : null;
        if (bEl) {
          const bRect = bEl.getBoundingClientRect();
          bottomVis = bRect.top < window.innerHeight && bRect.bottom > 0;
        } else {
          bottomVis = rect.bottom <= window.innerHeight && rect.bottom > 0;
        }

        const cards = Array.from(document.querySelectorAll('.stack-card'));
        const inViewCards = cards.filter(c => {
          const cr = c.getBoundingClientRect();
          return cr.top < window.innerHeight && cr.bottom > 0;
        });

        return { top: topVis, bottom: bottomVis, visibleCards: inViewCards.length };
      }, sec.id, sec.bottomSelector);

      if (res.top) topSeen = true;
      if (res.bottom) bottomSeen = true;
      // In consecutive flow, only 1 or 2 cards can be partially on screen at transition
      if (res.visibleCards > 2) overlapViolations++;
    }

    mobileSectionReports.push({
      name: sec.name,
      topSeen,
      bottomSeen
    });
    console.log(`[Mobile 390] Section ${sec.name.padEnd(16)} -> Top Seen: ${topSeen ? 'YES' : 'NO'}, Bottom Seen: ${bottomSeen ? 'YES' : 'NO'}`);

    // Take screenshot of section top and bottom
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await new Promise(r => setTimeout(r, 80));
    await page.screenshot({ path: path.join(verificationDir, `mob_${sec.id}_top.png`) });

    await page.evaluate((y, h) => window.scrollTo(0, y + h - 600), targetY, secHeight);
    await new Promise(r => setTimeout(r, 80));
    await page.screenshot({ path: path.join(verificationDir, `mob_${sec.id}_bottom.png`) });
  }

  console.log(`\nMobile Overlap Violations (>2 stacked cards in view simultaneously): ${overlapViolations}`);

  await browser.close();
  await closeServer();
  console.log('\nAll screenshots saved to qa/full_page_verification/');
}

runVerification().catch(err => {
  console.error(err);
  process.exit(1);
});

