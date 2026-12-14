// Production-build checks: run against `npm run build && npx vite preview --port 4173`.
// Usage: BASE_URL=http://127.0.0.1:4173 node tests/production.test.mjs
import { chromium } from 'playwright-core';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let failed = 0;
const check = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const requests = [];
const errors = [];
page.on('request', (r) => requests.push(r.url()));
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const t0 = Date.now();
await page.goto(BASE + '/', { waitUntil: 'load' });
const loadMs = Date.now() - t0;
await page.waitForSelector('#main');
// scroll through so every section (incl. certificates) mounts and loads its previews
for (let y = 0; y < 12000; y += 600) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(80);
}
await page.waitForTimeout(1500);

check('home loads (production)', loadMs < 5000, `${loadMs} ms to load event (local)`);
check('admin code NOT downloaded by visitors', !requests.some((u) => /AdminApp-/.test(u)));
check('PDF library NOT downloaded on home page', !requests.some((u) => /\/assets\/pdf-|pdf\.worker/.test(u)));
check('static certificate previews used', requests.some((u) => u.includes('/seed/previews/')));
check('demo video not downloaded on home', !requests.some((u) => u.endsWith('.mp4')));
const certImgs = await page.locator('#certificates img').count();
check('certificate previews render', certImgs >= 5, `${certImgs} images`);

// deep links (SPA fallback)
for (const path of ['/projects/smartmmc', '/admin', '/projects/unknown-thing']) {
  const res = await page.goto(BASE + path);
  await page.waitForTimeout(1200);
  const ok = res?.status() === 200 && (await page.locator('#root').innerHTML()).length > 100;
  check(`deep link ${path} serves the app`, ok, `HTTP ${res?.status()}`);
}

// admin loads lazily and works in production
await page.goto(BASE + '/admin');
await page.getByLabel('New password').waitFor();
check('admin bundle loads on /admin', requests.some((u) => /AdminApp-/.test(u)));

// opening a certificate loads pdf.js on demand
await page.goto(BASE + '/');
await page.waitForSelector('#main');
await page.locator('#certificates').scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
await page.click('button[aria-label^="View certificate: Data Analysis"]');
await page.waitForSelector('[role="dialog"] canvas', { timeout: 20000 });
check('pdf.js loads on demand and renders certificate', requests.some((u) => /pdf\.worker/.test(u)));

// project page video uses the static poster
await page.goto(BASE + '/projects/healthguard-ai');
await page.locator('#demo').scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);
const poster = await page.locator('#demo video').getAttribute('poster');
check('demo video has static poster', poster === '/seed/previews/healthguard-demo.webp', poster);

check('no runtime errors in production', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll production checks passed');
process.exit(failed ? 1 : 0);
