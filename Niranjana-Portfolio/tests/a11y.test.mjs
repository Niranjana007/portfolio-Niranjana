// Accessibility audit with axe-core (WCAG 2 A/AA) on key public and admin pages.
// Usage: node tests/a11y.test.mjs   (server on BASE_URL, default dev :5173)
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const AXE = resolve('node_modules/axe-core/axe.min.js');

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
let failed = 0;

async function audit(label) {
  // reveal everything (scroll-triggered content) before auditing
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(800);
  await page.addScriptTag({ path: AXE });
  const res = await page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) , count: v.nodes.length }));
  });
  const serious = res.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  console.log(`${serious.length ? 'FAIL' : 'PASS'}  a11y ${label}${res.length ? `  — ${res.map((v) => `${v.id}(${v.impact},${v.count})`).join(', ')}` : ''}`);
  for (const v of serious) console.log(`        ${v.id}: ${v.help}\n          e.g. ${v.nodes.join(' | ')}`);
  if (serious.length) failed++;
}

await page.goto(BASE + '/');
await page.waitForSelector('#main');
await audit('home');
await page.goto(BASE + '/projects/healthguard-ai');
await page.waitForSelector('h1');
await audit('project page');
await page.goto(BASE + '/nope');
await page.waitForTimeout(800);
await audit('404');
await page.goto(BASE + '/admin');
await page.waitForSelector('input#pw');
await audit('admin setup');
await page.fill('#pw', 'pastel-luxury-2026');
await page.fill('#pw2', 'pastel-luxury-2026');
await page.click('button[type="submit"]');
await page.getByRole('heading', { name: /Good/ }).waitFor();
await audit('admin dashboard');
for (const p of ['profile', 'projects/prj_healthguard', 'certificates', 'skills', 'media', 'settings']) {
  await page.goto(BASE + '/admin/' + p);
  await page.waitForTimeout(1000);
  await audit('admin ' + p);
}
await browser.close();
console.log(failed ? `\n${failed} page(s) with serious issues` : '\nNo serious accessibility issues');
process.exit(failed ? 1 : 0);
