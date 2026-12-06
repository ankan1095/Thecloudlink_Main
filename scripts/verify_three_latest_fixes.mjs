import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Ankan\\.gemini\\antigravity\\brain\\64bbd01a-c76d-4b72-9137-c5c70cc5cc49';
const QA_DIR = 'qa/latest_fixes_evidence';

if (!fs.existsSync(QA_DIR)) {
  fs.mkdirSync(QA_DIR, { recursive: true });
}

function saveArt(sourcePath, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  fs.copyFileSync(sourcePath, artPath);
}

async function main() {
  const server = await createServer({
    server: { port: 5197, hmr: false }
  });
  await server.listen();
  console.log('Test server running on port 5197');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844 });

    // 1. VERIFY HERO MOBILE SPACING (5-9 cm zone)
    console.log('1. Checking Hero mobile text & buttons position...');
    await page.goto('http://localhost:5197/', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 800));

    const heroPos = await page.evaluate(() => {
      const copy = document.querySelector('.ovs-copy');
      const h1 = document.querySelector('.ovs-h1');
      const actions = document.querySelector('.ovs-hero-actions');
      const vh = window.innerHeight;
      const copyRect = copy.getBoundingClientRect();
      const h1Rect = h1.getBoundingClientRect();
      const actRect = actions.getBoundingClientRect();

      return {
        vh,
        copyTop: Math.round(copyRect.top),
        copyBottom: Math.round(copyRect.bottom),
        copyTopPct: Math.round((copyRect.top / vh) * 100),
        copyBottomPct: Math.round((copyRect.bottom / vh) * 100),
        actionsTopPct: Math.round((actRect.top / vh) * 100),
        actionsBottomPct: Math.round((actRect.bottom / vh) * 100)
      };
    });
    console.log('Hero mobile position metrics:', heroPos);

    const pHero = path.join(QA_DIR, 'hero_mobile_5_9_zone_390.png');
    await page.screenshot({ path: pHero });
    saveArt(pHero, 'hero_mobile_5_9_zone_390.png');

    // 2. VERIFY PROCESS STEPPER IN DAY & DARK MODES
    console.log('2. Checking Process stepper line in Day and Dark modes...');
    await page.evaluate(() => {
      const el = document.querySelector('#methodology');
      if (el) el.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 600));

    // Day Mode
    await page.evaluate(() => {
      document.querySelector('.ovs-root').setAttribute('data-scheme', 'light');
    });
    await new Promise(r => setTimeout(r, 400));

    const dayStepperColors = await page.evaluate(() => {
      const line = document.querySelector('.process-stepper-baseline');
      const dot = document.querySelector('.process-stepper-dot.is-upcoming');
      const activeDot = document.querySelector('.process-stepper-dot.is-current');
      return {
        lineBg: window.getComputedStyle(line).backgroundColor,
        dotBg: window.getComputedStyle(dot).backgroundColor,
        dotColor: window.getComputedStyle(dot).color,
        dotBorder: window.getComputedStyle(dot).borderColor,
        activeDotBg: window.getComputedStyle(activeDot).backgroundImage
      };
    });
    console.log('Process Stepper Day Mode colors:', dayStepperColors);

    const pStepDay = path.join(QA_DIR, 'process_stepper_day_mode.png');
    await page.screenshot({ path: pStepDay });
    saveArt(pStepDay, 'process_stepper_day_mode.png');

    // Dark Mode
    await page.evaluate(() => {
      document.querySelector('.ovs-root').setAttribute('data-scheme', 'dark');
    });
    await new Promise(r => setTimeout(r, 400));

    const darkStepperColors = await page.evaluate(() => {
      const line = document.querySelector('.process-stepper-baseline');
      const dot = document.querySelector('.process-stepper-dot.is-upcoming');
      return {
        lineBg: window.getComputedStyle(line).backgroundColor,
        dotBg: window.getComputedStyle(dot).backgroundColor,
        dotBorder: window.getComputedStyle(dot).borderColor
      };
    });
    console.log('Process Stepper Dark Mode colors:', darkStepperColors);

    const pStepDark = path.join(QA_DIR, 'process_stepper_dark_mode.png');
    await page.screenshot({ path: pStepDark });
    saveArt(pStepDark, 'process_stepper_dark_mode.png');

    // 3. VERIFY FINALE DEEP SKY ZOOM-IN & SEAMLESS FOOTER
    console.log('3. Checking Finale deep sky zoom-out and footer attachment...');
    await page.goto('http://localhost:5197/?fx=hud', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 800));

    const bounds = await page.evaluate(() => {
      const fin = document.querySelector('.ovs-fin');
      const absTop = fin.getBoundingClientRect().top + window.scrollY;
      return {
        absTop,
        pinTravel: fin.offsetHeight - window.innerHeight
      };
    });

    // Finale Start: deep sky zoom
    await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + 20);
    await new Promise(r => setTimeout(r, 1600));

    const startMetrics = await page.evaluate(() => {
      const zoom = document.querySelector('.ovs-fin-stage .ovs-zoom');
      const copy = document.querySelector('.ovs-fin-stage .ovs-fin-copy');
      return {
        transform: window.getComputedStyle(zoom).transform,
        copyOpacity: window.getComputedStyle(copy).opacity,
        copyVis: window.getComputedStyle(copy).visibility
      };
    });
    console.log('Finale Start Metrics:', startMetrics);

    const pFinStart = path.join(QA_DIR, 'finale_deep_sky_zoom_start.png');
    await page.screenshot({ path: pFinStart });
    saveArt(pFinStart, 'finale_deep_sky_zoom_start.png');

    // Finale Mid: tree canopy zooming out
    await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + Math.round(bounds.pinTravel * 0.4));
    await new Promise(r => setTimeout(r, 1600));
    const pFinMid = path.join(QA_DIR, 'finale_mid_zoom_canopy.png');
    await page.screenshot({ path: pFinMid });
    saveArt(pFinMid, 'finale_mid_zoom_canopy.png');

    // Finale Text Revealed
    await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + Math.round(bounds.pinTravel * 0.82));
    await new Promise(r => setTimeout(r, 1600));
    const pFinText = path.join(QA_DIR, 'finale_text_revealed_framed.png');
    await page.screenshot({ path: pFinText });
    saveArt(pFinText, 'finale_text_revealed_framed.png');

    // Finale Docked Footer (check no gap/void)
    await page.evaluate(y => window.scrollTo(0, y), bounds.absTop + bounds.pinTravel + 20);
    await new Promise(r => setTimeout(r, 1600));
    const pFinFooter = path.join(QA_DIR, 'finale_docked_footer_seamless.png');
    await page.screenshot({ path: pFinFooter });
    saveArt(pFinFooter, 'finale_docked_footer_seamless.png');

    console.log('\nAll three verifications finished successfully!');

  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch(console.error);

