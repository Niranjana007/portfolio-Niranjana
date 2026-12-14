// Renders docs/technical-documentation.html → Niranjana-Portfolio-Technical-Documentation.pdf
// (project root) using the installed Chrome.  Usage: node scripts/build-docs.mjs
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const src = pathToFileURL(resolve('docs/technical-documentation.html')).href;
const out = resolve('Niranjana-Portfolio-Technical-Documentation.pdf');

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.goto(src, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({
  path: out,
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: true,
  headerTemplate: '<div></div>',
  footerTemplate: `<div style="width:100%;font-family:Arial,sans-serif;font-size:7.5px;color:#75665C;padding:0 18mm;display:flex;justify-content:space-between">
      <span>Niranjana Portfolio — Technical Documentation · v1.0</span>
      <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
});
await browser.close();
console.log('wrote', out);
