import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

async function verifyDesktop() {
  const server = await createServer({
    server: { port: 4199 }
  });
  await server.listen();
  console.log('Server running on http://localhost:4199');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:4199', { waitUntil: 'networkidle2' });

  const desktopChecks = await page.evaluate(() => {
    // 1. Check Navbar: Desktop links should be visible, hamburger should be hidden
    const links = document.querySelector('.ovs-links');
    const burger = document.querySelector('.ovs-burger');
    const linksStyle = links ? window.getComputedStyle(links) : null;
    const burgerStyle = burger ? window.getComputedStyle(burger) : null;

    // 2. Check Pricing: Desktop 3-column grid should be active
    const plans = document.querySelector('.ovs-plans');
    const plansStyle = plans ? window.getComputedStyle(plans) : null;
    const planCards = Array.from(document.querySelectorAll('.ovs-plan'));
    const planStyles = planCards.map(p => {
      const ps = window.getComputedStyle(p);
      return {
        id: p.id || p.className,
        display: ps.display,
        background: ps.backgroundColor,
        width: ps.width,
        height: ps.height
      };
    });

    // 3. Check Process tree & steps: Desktop side-by-side grid
    const procGrid = document.querySelector('.ovs-proc-grid');
    const procStyle = procGrid ? window.getComputedStyle(procGrid) : null;

    // 4. Check Work Section: Desktop track layout
    const workTrack = document.querySelector('.ovs-track');
    const workStyle = workTrack ? window.getComputedStyle(workTrack) : null;

    return {
      navbar: {
        linksDisplay: linksStyle ? linksStyle.display : null,
        burgerDisplay: burgerStyle ? burgerStyle.display : null,
        isDesktopNavbarCorrect: linksStyle?.display === 'flex' && burgerStyle?.display === 'none'
      },
      pricing: {
        display: plansStyle ? plansStyle.display : null,
        gridTemplateColumns: plansStyle ? plansStyle.gridTemplateColumns : null,
        cardsCount: planCards.length,
        is3Columns: plansStyle?.gridTemplateColumns?.split(' ').length === 3,
        featuredCardBg: planStyles[1]?.background
      },
      process: {
        display: procStyle ? procStyle.display : null,
        gridTemplateColumns: procStyle ? procStyle.gridTemplateColumns : null
      },
      work: {
        display: workStyle ? workStyle.display : null
      }
    };
  });

  console.log('Desktop Preservation Results:', JSON.stringify(desktopChecks, null, 2));

  await browser.close();
  await server.close();
}

verifyDesktop().catch(console.error);

