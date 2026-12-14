// Utility: screenshot each home section (and optional extra URLs) at a given width.
// Usage: node tests/screens.mjs <outDir> <width> [sectionIds...]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [out = 'test-screens', w = '1440', ...ids] = process.argv.slice(2);
const sections = ids.length ? ids : ['about', 'experience', 'education', 'skills', 'projects', 'certificates', 'contact'];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const width = Number(w);
const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 900 } });
await page.goto(BASE + '/');
await page.waitForSelector('#main');
const h = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < h; y += 400) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(90);
}
await page.waitForTimeout(1500);
for (const id of sections) {
  const el = page.locator(`#${id}`);
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await el.screenshot({ path: join(out, `${id}-${width}.png`) });
}
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(600);
await page.locator('footer').screenshot({ path: join(out, `footer-${width}.png`) });
await browser.close();
console.log('saved', sections.length + 1, 'screens to', out);
