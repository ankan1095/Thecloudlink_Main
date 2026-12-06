import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

async function inspectGaps() {
  const server = await createServer({
    server: { port: 4211 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4211');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  // Match Android screen ratio in user's video (576x1280 or standard 390x844 / 360x800)
  const vWidth = 360;
  const vHeight = 800;
  await page.setViewport({ width: vWidth, height: vHeight, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4211', { waitUntil: 'networkidle2' });

  // 1. Check Hero height & transition to #about
  const heroData = await page.evaluate(() => {
    const hero = document.querySelector('.ovs-hero');
    const stage = document.querySelector('.ovs-stage');
    const about = document.getElementById('about');
    const heroRect = hero.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const aboutRect = about.getBoundingClientRect();
    return {
      heroHeight: hero.offsetHeight,
      stageHeight: stage.offsetHeight,
      aboutTopAtPageLoad: about.offsetTop,
      gapBetweenStageAndAbout: about.offsetTop - hero.offsetHeight
    };
  });
  console.log('--- 1. HERO & ABOUT TRANSITION ---');
  console.log(JSON.stringify(heroData, null, 2));

  // 2. Check Overlap at 0:04 (About and Craft)
  // Scroll down until #about is sticking and #craft is entering
  console.log('\n--- 2. ABOUT & CRAFT (0:04) ---');
  await page.evaluate(() => {
    const craft = document.getElementById('craft');
    craft.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 200));

  const craftData = await page.evaluate(() => {
    const about = document.getElementById('about');
    const craft = document.getElementById('craft');
    const aboutRect = about.getBoundingClientRect();
    const craftRect = craft.getBoundingClientRect();
    const aboutStyle = window.getComputedStyle(about);
    const craftStyle = window.getComputedStyle(craft);
    return {
      scrollY: window.scrollY,
      about: {
        top: Math.round(aboutRect.top),
        bottom: Math.round(aboutRect.bottom),
        height: Math.round(aboutRect.height),
        position: aboutStyle.position,
        stickyTop: aboutStyle.top,
        visibility: aboutStyle.visibility,
        opacity: aboutStyle.opacity
      },
      craft: {
        top: Math.round(craftRect.top),
        bottom: Math.round(craftRect.bottom),
        height: Math.round(craftRect.height),
        position: craftStyle.position,
        stickyTop: craftStyle.top,
        visibility: craftStyle.visibility,
        opacity: craftStyle.opacity
      },
      overlapPx: Math.max(0, Math.round(aboutRect.bottom - craftRect.top))
    };
  });
  console.log(JSON.stringify(craftData, null, 2));

  // 3. Check Craft & Services (0:44 collision)
  console.log('\n--- 3. CRAFT & SERVICES (0:44) ---');
  await page.evaluate(() => {
    const services = document.getElementById('services');
    services.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 200));

  const servicesData = await page.evaluate(() => {
    const craft = document.getElementById('craft');
    const services = document.getElementById('services');
    const craftRect = craft.getBoundingClientRect();
    const servicesRect = services.getBoundingClientRect();
    const craftStyle = window.getComputedStyle(craft);
    const servicesStyle = window.getComputedStyle(services);
    return {
      scrollY: window.scrollY,
      craft: {
        top: Math.round(craftRect.top),
        bottom: Math.round(craftRect.bottom),
        height: Math.round(craftRect.height),
        stickyTop: craftStyle.top,
        visibility: craftStyle.visibility
      },
      services: {
        top: Math.round(servicesRect.top),
        bottom: Math.round(servicesRect.bottom),
        height: Math.round(servicesRect.height),
        stickyTop: servicesStyle.top,
        visibility: servicesStyle.visibility
      },
      overlapPx: Math.max(0, Math.round(craftRect.bottom - servicesRect.top))
    };
  });
  console.log(JSON.stringify(servicesData, null, 2));

  // 4. Check Process & Post-process (0:57 - 1:13)
  console.log('\n--- 4. POST-PROCESS MILESTONE POLICIES (1:04 - 1:13) ---');
  await page.evaluate(() => {
    const p = document.getElementById('written-agreement');
    if (p) p.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 200));

  const postProcData = await page.evaluate(() => {
    const proc = document.getElementById('process');
    const p11 = document.getElementById('project-confirmation');
    const p12 = document.getElementById('predev-kickoff');
    const p13 = document.getElementById('written-agreement');

    return {
      scrollY: window.scrollY,
      process: proc ? {
        top: Math.round(proc.getBoundingClientRect().top),
        bottom: Math.round(proc.getBoundingClientRect().bottom),
        height: proc.offsetHeight
      } : null,
      p11_confirmation: p11 ? {
        top: Math.round(p11.getBoundingClientRect().top),
        bottom: Math.round(p11.getBoundingClientRect().bottom),
        height: p11.offsetHeight,
        stickyTop: window.getComputedStyle(p11).top,
        visibility: window.getComputedStyle(p11).visibility
      } : null,
      p12_kickoff: p12 ? {
        top: Math.round(p12.getBoundingClientRect().top),
        bottom: Math.round(p12.getBoundingClientRect().bottom),
        height: p12.offsetHeight,
        stickyTop: window.getComputedStyle(p12).top,
        visibility: window.getComputedStyle(p12).visibility
      } : null,
      p13_agreement: p13 ? {
        top: Math.round(p13.getBoundingClientRect().top),
        bottom: Math.round(p13.getBoundingClientRect().bottom),
        height: p13.offsetHeight,
        stickyTop: window.getComputedStyle(p13).top,
        visibility: window.getComputedStyle(p13).visibility
      } : null
    };
  });
  console.log(JSON.stringify(postProcData, null, 2));

  await browser.close();
  await server.close();
}

inspectGaps().catch(console.error);

