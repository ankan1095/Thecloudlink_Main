import puppeteer from 'puppeteer-core';
import { startStaticServer } from './server-helper.js';

async function verifyR9() {
  const { url, close: closeServer } = await startStaticServer();

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Test 1: Mobile (390x844)
  console.log('--- Checking Mobile 390x844 ---');
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const touchTargets = await page.evaluate(() => {
    const results = [];
    // icon-btn
    const iconBtns = document.querySelectorAll('.ovs-icon-btn');
    iconBtns.forEach(btn => {
      const rect = btn.getBoundingClientRect();
      results.push({ name: '.ovs-icon-btn', width: rect.width, height: rect.height, ok: rect.width >= 44 && rect.height >= 44 });
    });
    // burger
    const burger = document.querySelector('.ovs-burger');
    if (burger) {
      const rect = burger.getBoundingClientRect();
      results.push({ name: '.ovs-burger', width: rect.width, height: rect.height, ok: rect.width >= 44 && rect.height >= 44 });
    }
    // seg buttons
    const segBtns = document.querySelectorAll('.ovs-seg button');
    segBtns.forEach(btn => {
      const rect = btn.getBoundingClientRect();
      results.push({ name: '.ovs-seg button', width: rect.width, height: rect.height, ok: rect.height >= 44 });
    });
    // dots buttons
    const dotBtns = document.querySelectorAll('.ovs-dots button');
    dotBtns.forEach(btn => {
      const rect = btn.getBoundingClientRect();
      results.push({ name: '.ovs-dots button', width: rect.width, height: rect.height, ok: rect.height >= 44 && rect.width >= 44 });
    });
    // FAQ accordion buttons
    const faqBtns = document.querySelectorAll('.ovs-acc-item h3 button');
    faqBtns.forEach(btn => {
      const rect = btn.getBoundingClientRect();
      results.push({ name: '.ovs-acc-item button', width: rect.width, height: rect.height, ok: rect.height >= 44 });
    });
    return results;
  });

  const failedTargets = touchTargets.filter(t => !t.ok);
  console.log(`Touch targets checked: ${touchTargets.length}. Failures: ${failedTargets.length}`);
  if (failedTargets.length > 0) {
    console.log('Failed targets:', failedTargets);
  } else {
    console.log('All touch targets >= 44px OK!');
  }

  // Check contact select options
  const selectChecks390 = await page.evaluate(() => {
    const selects = document.querySelectorAll('.ovs-contact-card select');
    const out = [];
    selects.forEach((sel, idx) => {
      const rect = sel.getBoundingClientRect();
      const style = window.getComputedStyle(sel);
      const options = Array.from(sel.options).map(o => o.text);
      out.push({
        idx,
        width: rect.width,
        fontSize: style.fontSize,
        padding: style.padding,
        optionsCount: options.length,
        options
      });
    });
    return out;
  });
  console.log('Contact Select at 390px:', JSON.stringify(selectChecks390, null, 2));

  // Test 2: Tablet/Desktop 1024px
  console.log('\n--- Checking 1024x768 ---');
  await page.setViewport({ width: 1024, height: 768 });
  await page.goto(url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const selectChecks1024 = await page.evaluate(() => {
    const selects = document.querySelectorAll('.ovs-contact-card select');
    const out = [];
    selects.forEach((sel, idx) => {
      const rect = sel.getBoundingClientRect();
      const style = window.getComputedStyle(sel);
      out.push({
        idx,
        width: rect.width,
        fontSize: style.fontSize,
        padding: style.padding
      });
    });
    return out;
  });
  console.log('Contact Select at 1024px:', JSON.stringify(selectChecks1024, null, 2));

  // Test 3: prefers-reduced-motion
  console.log('\n--- Checking prefers-reduced-motion: reduce ---');
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const reducedMotionState = await page.evaluate(() => {
    const cards = document.querySelectorAll('.stack-card, .ovs-card, .ovs-plan');
    const out = [];
    cards.forEach((c, i) => {
      const style = window.getComputedStyle(c);
      if (i < 5) {
        out.push({
          tag: c.className.split(' ')[0],
          position: style.position,
          top: style.top,
          transform: style.transform,
          opacity: style.opacity
        });
      }
    });
    return out;
  });
  console.log('Reduced motion card styles (sample):', JSON.stringify(reducedMotionState, null, 2));

  await browser.close();
  closeServer();
}

verifyR9().catch(err => {
  console.error(err);
  process.exit(1);
});
