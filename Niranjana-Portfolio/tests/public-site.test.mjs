// Public-site smoke test + screenshots across breakpoints.
// Usage: node tests/public-site.test.mjs [outDir]   (with the dev server on :5173)
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = process.argv[2] ?? 'test-screens';
const SHOTS = process.env.SHOTS !== '0';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
let failed = 0;
const check = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};

async function revealAll(page) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y < h; y += Math.round(vh * 0.6)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}

const widths = [360, 375, 390, 430, 768, 1024, 1440];

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 768 ? 800 : 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await page.goto(BASE + '/');
  await page.waitForSelector('#main', { timeout: 15000 });
  await page.waitForTimeout(2600);
  if (SHOTS && (w === 390 || w === 1440)) await page.screenshot({ path: join(OUT, `hero-${w}.png`) });
  await revealAll(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`no horizontal overflow @${w}px`, overflow <= 0, `overflow ${overflow}px`);
  if (SHOTS && [360, 390, 768, 1024, 1440].includes(w)) await page.screenshot({ path: join(OUT, `home-${w}.png`), fullPage: true });
  check(`no console errors @${w}px`, errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

// ── interactions (desktop + mobile) ──
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(BASE + '/');
  await page.waitForSelector('#main');
  await page.waitForTimeout(800);

  // sections exist
  const ids = await page.evaluate(() => ['top', 'about', 'experience', 'education', 'skills', 'projects', 'certificates', 'contact'].filter((id) => !document.getElementById(id)));
  check('all 8 sections render', ids.length === 0, ids.join(','));

  // nav link scrolls
  await page.click('nav[aria-label="Primary"] a[href="/#projects"]');
  await page.waitForTimeout(1200);
  const projTop = await page.evaluate(() => document.getElementById('projects').getBoundingClientRect().top);
  check('nav link scrolls to section', Math.abs(projTop) < 140, `top ${Math.round(projTop)}`);

  const cards = await page.locator('#projects article').count();
  check('4 project cards rendered from data', cards === 4, `${cards}`);

  // filter
  await page.click('#projects button:has-text("Machine Learning")');
  await page.waitForTimeout(900);
  const filtered = await page.locator('#projects article').count();
  check('project category filter', filtered === 2, `${filtered}`);
  await page.click('#projects button:has-text("All")');
  await page.waitForTimeout(700);

  // resume download link
  const resumeHref = await page.locator('a:has-text("Download Resume")').first().getAttribute('href');
  check('resume button points at saved resume', resumeHref?.endsWith('.pdf'), resumeHref);
  const resumeStatus = await page.evaluate(async (h) => (await fetch(h)).status, resumeHref);
  check('resume file is served', resumeStatus === 200, `${resumeStatus}`);

  // certificate modal with PDF
  await page.locator('#certificates').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.click('button[aria-label^="View certificate: Data Analysis"]');
  await page.waitForSelector('[role="dialog"] canvas', { timeout: 15000 });
  check('certificate modal renders PDF pages', true);
  if (SHOTS) await page.screenshot({ path: join(OUT, 'cert-modal-1440.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  check('Escape closes modal', (await page.locator('[role="dialog"]').count()) === 0);

  // ICGCCT placeholder
  await page.click('button[aria-label^="View certificate: Certificate of Participation"]');
  await page.waitForTimeout(700);
  const ph = await page.locator('[role="dialog"]:has-text("SCT/2026/02/ECE/ICGCCT2026/121")').count();
  check('ICGCCT details shown without image', ph === 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // experience document
  await page.click('#experience button:has-text("completion letters")');
  await page.waitForSelector('[role="dialog"] canvas', { timeout: 15000 });
  const pages = await page.locator('[role="dialog"] canvas').count();
  check('Shiash letters open (both pages)', pages === 2, `${pages} pages`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // contact validation
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.click('#contact button[type="submit"]');
  const errsShown = await page.locator('#contact [id$="-err"]').count();
  check('contact form validates', errsShown === 3, `${errsShown} errors`);

  // project page
  await page.goto(BASE + '/projects/healthguard-ai');
  await page.waitForSelector('h1');
  await page.waitForTimeout(1500);
  const h1 = await page.getByRole('heading', { level: 1, name: 'HealthGuard AI' }).count();
  check('project page renders', h1 === 1, String(h1));
  const title = await page.title();
  check('project page title (SEO)', title.startsWith('HealthGuard AI'), title);
  if (SHOTS) await page.screenshot({ path: join(OUT, 'project-1440.png') });
  await page.locator('#demo').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const vid = await page.evaluate(() => {
    const v = document.querySelector('#demo video');
    return v ? { src: v.getAttribute('src'), ready: v.readyState } : null;
  });
  check('HealthGuard demo video present', !!vid && vid.src.includes('healthguard-demo.mp4'), JSON.stringify(vid));
  await revealAll(page);
  if (SHOTS) await page.screenshot({ path: join(OUT, 'project-full-1440.png'), fullPage: true });

  // back link
  await page.click('a:has-text("All projects")');
  await page.waitForTimeout(1500);
  check('back to projects returns home', page.url().endsWith('/#projects'), page.url());

  // 404
  await page.goto(BASE + '/projects/does-not-exist');
  await page.waitForTimeout(800);
  check('unknown project → friendly 404', (await page.locator('text=wandered').count()) === 1);

  check('no page errors during interactions', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  await page.waitForSelector('#main');
  await page.waitForTimeout(800);
  await page.click('button[aria-label="Open menu"]');
  await page.waitForTimeout(900);
  if (SHOTS) await page.screenshot({ path: join(OUT, 'menu-390.png') });
  check('mobile menu opens', (await page.locator('#mobile-menu').count()) === 1);
  await page.click('#mobile-menu a:has-text("Certificates")');
  await page.waitForTimeout(1500);
  check('mobile menu closes after navigating', (await page.locator('#mobile-menu').count()) === 0);
  const top = await page.evaluate(() => document.getElementById('certificates').getBoundingClientRect().top);
  check('mobile menu link scrolls to section', Math.abs(top) < 140, `top ${Math.round(top)}`);

  await page.goto(BASE + '/projects/smartmmc');
  await page.waitForTimeout(1500);
  await revealAll(page);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('project page no overflow @390', ov <= 0, `${ov}px`);
  if (SHOTS) await page.screenshot({ path: join(OUT, 'project-390.png'), fullPage: true });
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll public-site checks passed');
process.exit(failed ? 1 : 0);
