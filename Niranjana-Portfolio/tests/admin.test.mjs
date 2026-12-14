// Admin portal end-to-end test (real Chrome, real IndexedDB/localStorage).
// Usage: node tests/admin.test.mjs [screenshotDir]   (dev server on :5173)
// Leaves the browser profile clean: everything runs in a throwaway context.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = process.argv[2];
if (OUT) mkdirSync(OUT, { recursive: true });
const IMG = resolve('public/seed/avatar.png');
const PDF = resolve('public/seed/certificates/power-bi-microsoft.pdf');
const PDF2 = resolve('public/seed/Niranjana_Thirunavukkarasu_Resume.pdf');
const PASSWORD = 'pastel-luxury-2026';

let failed = 0;
const check = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};
const shot = async (page, name) => OUT && page.screenshot({ path: join(OUT, `${name}.png`), fullPage: false });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

// Read what the app actually persisted (independent of module instances / HMR).
const draftState = () =>
  page.evaluate(async () => {
    const { cloneSeed } = await import('/src/data/seed.ts');
    const published = JSON.parse(localStorage.getItem('nt-portfolio:published:v1') || 'null') ?? cloneSeed();
    const draft = JSON.parse(localStorage.getItem('nt-portfolio:draft:v1') || 'null') ?? published;
    return { draft, published };
  });
const saveBar = () => page.getByRole('button', { name: 'Save changes' });
const confirmDialog = (label) => page.getByRole('dialog').getByRole('button', { name: label });
const toastText = async () => (await page.locator('[role="status"], [role="alert"]').allInnerTexts()).join(' | ');

// ── first visit: password setup ──
await page.goto(BASE + '/admin');
await page.getByRole('heading', { name: /Create your password/ }).waitFor();
check('first visit shows password setup', true);
await shot(page, 'admin-setup');
await page.getByLabel('New password').fill('short');
await page.getByLabel('Confirm password').fill('short');
await page.getByRole('button', { name: /Create password/ }).click();
check('setup rejects short password', (await page.getByRole('alert').innerText()).includes('at least'));
await page.getByLabel('New password').fill(PASSWORD);
await page.getByLabel('Confirm password').fill(PASSWORD);
await page.getByRole('button', { name: /Create password/ }).click();
await page.getByRole('heading', { name: /Good (morning|afternoon|evening), Niranjana/ }).waitFor();
check('password created → dashboard', true);

// ── dashboard stats ──
const statText = await page.locator('main ul').first().innerText();
check('dashboard shows content counts', /4\s*Projects/.test(statText) && /6\s*Certificates/.test(statText) && /19\s*Skills/.test(statText) && /2\s*Experience/.test(statText), statText.replace(/\s+/g, ' '));
check('dashboard shows completion %', /\d+%/.test(await page.locator('text=complete').locator('..').innerText()));
await shot(page, 'admin-dashboard');

// ── personal info: edit + upload + save ──
await page.getByRole('link', { name: 'Personal Information' }).click();
await page.getByLabel('Professional title').fill('Data Analytics & Cloud Engineer');
await saveBar().waitFor();
check('save bar appears on edit', true);

// unsaved-changes guard
await page.getByRole('link', { name: 'Projects' }).first().click();
await page.getByRole('heading', { name: 'Leave without saving?' }).waitFor();
check('navigation guard warns about unsaved changes', true);
await confirmDialog('Stay').click();
check('“Stay” keeps you on the page', page.url().endsWith('/admin/profile'));

await page.getByLabel('LinkedIn URL').fill('not-a-url');
await saveBar().click();
check('invalid URL blocks save', (await page.getByText('Use a full link starting with https://').count()) > 0);
await page.getByLabel('LinkedIn URL').fill('https://www.linkedin.com/in/example');
// upload a new profile photo (first file input on the page)
await page.locator('input[type="file"]').first().setInputFiles(IMG);
await page.waitForTimeout(1500);
await saveBar().click();
await page.waitForTimeout(600);
let st = await draftState();
check('personal info saved to draft', st.draft.profile.title === 'Data Analytics & Cloud Engineer' && st.draft.profile.profileImage.startsWith('media:'), st.draft.profile.profileImage);
check('LinkedIn link saved to socials', st.draft.socials.find((s) => s.icon === 'linkedin')?.url === 'https://www.linkedin.com/in/example');
check('published copy unchanged until publish', st.published.profile.title === 'Data Analytics & Cloud Solutions');
check('top bar shows unpublished changes', (await page.getByText('Unpublished changes').count()) > 0);

// ── projects: create with cover + screenshots ──
await page.getByRole('link', { name: 'Projects' }).first().click();
await page.getByRole('button', { name: 'Add project' }).click();
await page.getByLabel('Project title').fill('Azure Notification Hub');
check('slug auto-generated from title', (await page.getByLabel('Page link').inputValue()) === 'azure-notification-hub');
await page.getByLabel('Short description').fill('Automated notification workflows on Azure Logic Apps.');
await page.getByLabel('Category').fill('Cloud & Integration');
const techInput = page.getByLabel('Technology tags');
await techInput.fill('Logic Apps');
await techInput.press('Enter');
await techInput.fill('Key Vault,');
// cover = first image MediaField; screenshots input is the multiple one
await page.locator('input[type="file"]:not([multiple])').nth(0).setInputFiles(IMG);
await page.locator('input[type="file"][multiple]').setInputFiles([IMG, IMG]);
await page.waitForTimeout(2500);
check('two screenshots uploaded', (await page.getByLabel(/Caption for screenshot/).count()) === 2);
await page.getByLabel('Caption for screenshot 1').fill('Workflow designer');
await saveBar().click();
await page.waitForURL(/\/admin\/projects\/prj_/);
check('new project saved → editor URL', true);
st = await draftState();
const created = st.draft.projects.find((p) => p.slug === 'azure-notification-hub');
check(
  'project saved with cover, screenshots, tags',
  !!created && created.cover.startsWith('media:') && created.screenshots.length === 2 && created.tech.join() === 'Logic Apps,Key Vault' && created.screenshots[0].caption === 'Workflow designer',
  JSON.stringify(created && { cover: created.cover, shots: created.screenshots.length, tech: created.tech }),
);
await shot(page, 'admin-project-edit');

await page.getByRole('link', { name: 'All projects' }).click();
await page.getByRole('button', { name: /^Duplicate Azure Notification Hub$/ }).click();
await page.waitForTimeout(500);
check('duplicate project', (await draftState()).draft.projects.length === 6);
await page.getByRole('button', { name: /^Delete Azure Notification Hub \(copy\)$/ }).click();
await confirmDialog('Delete').click();
await page.waitForTimeout(500);
check('delete project (with confirmation)', (await draftState()).draft.projects.length === 5);
await page.getByRole('button', { name: /^Move Azure Notification Hub up$/ }).click();
await page.waitForTimeout(400);
st = await draftState();
check('reorder project', st.draft.projects[3].slug === 'azure-notification-hub', st.draft.projects.map((p) => p.slug).join(','));
await page.getByRole('button', { name: /^Mark Azure Notification Hub as featured$/ }).click();
await page.waitForTimeout(400);
check('mark as featured', (await draftState()).draft.projects.find((p) => p.slug === 'azure-notification-hub').featured === true);
await shot(page, 'admin-projects');

// ── certificates: add with PDF, edit ICGCCT ──
await page.getByRole('link', { name: 'Certificates' }).click();
await page.getByRole('button', { name: 'Add certificate' }).first().click();
const dlg = page.getByRole('dialog');
await dlg.getByLabel('Certificate name').fill('Azure Fundamentals (test)');
await dlg.getByLabel('Issuing organisation').fill('Microsoft');
await dlg.getByLabel('Date issued').fill('2026-09-15');
await dlg.locator('input[type="file"]').setInputFiles(PDF);
await page.waitForTimeout(2500);
await dlg.getByRole('button', { name: 'Save', exact: true }).click();
await page.waitForTimeout(600);
st = await draftState();
const cert = st.draft.certificates.find((c) => c.name === 'Azure Fundamentals (test)');
check('certificate added with PDF', !!cert && cert.file.startsWith('media:') && cert.date === '2026-09-15');
await page.getByRole('button', { name: /^Edit Certificate of Participation/ }).first().click();
await page.getByRole('dialog').locator('input[type="file"]').setInputFiles(IMG);
await page.waitForTimeout(1500);
await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
await page.waitForTimeout(600);
check('certificate image replaced', (await draftState()).draft.certificates[0].file.startsWith('media:'));
await shot(page, 'admin-certificates');

// ── experience + skills ──
await page.getByRole('link', { name: 'Experience' }).click();
await page.getByRole('button', { name: 'Add experience' }).first().click();
await page.getByRole('dialog').getByLabel('Company').fill('Test Company');
await page.getByRole('dialog').getByLabel('Role').fill('Analyst');
await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
await page.waitForTimeout(500);
check('experience added', (await draftState()).draft.experience.length === 3);

await page.getByRole('link', { name: 'Skills' }).click();
const firstCat = page.locator('main section').first();
await firstCat.getByRole('button', { name: 'Add skill' }).click();
await firstCat.getByLabel('Skill name').last().fill('Databricks');
await firstCat.getByRole('button', { name: 'Add skill' }).click(); // an empty row — dropped on save
await saveBar().click();
await page.waitForTimeout(600);
st = await draftState();
check('skill added', st.draft.skills[0].skills.at(-1).name === 'Databricks' && st.draft.skills[0].skills.length === 7, st.draft.skills[0].skills.map((s) => s.name).join(','));
check('form is clean after save (empty rows dropped)', (await saveBar().count()) === 0);

// ── resume: upload + save & publish ──
await page.getByRole('link', { name: 'Resume' }).click();
await page.locator('input[type="file"]').first().setInputFiles(PDF2);
await page.waitForTimeout(2000);
await page.getByLabel('Download file name').fill('Niranjana_CV_2026');
await page.getByRole('button', { name: 'Save & publish resume now' }).click();
await page.waitForTimeout(800);
st = await draftState();
check('resume replaced and published', st.published.profile.resume.startsWith('media:') && st.published.profile.resumeFileName === 'Niranjana_CV_2026.pdf', st.published.profile.resumeFileName);

// ── preview opens a draft tab ──
const [popup] = await Promise.all([ctx.waitForEvent('page'), page.getByRole('button', { name: 'Preview' }).first().click()]);
await popup.waitForURL(/preview=draft/);
await popup.waitForSelector('#main', { timeout: 15000 });
check('Preview opens the draft site in a new tab', (await popup.locator('text=Previewing').count()) + (await popup.locator('text=Preview').count()) > 0);
await popup.close();

// ── publish + public site reflects it ──
// make one more draft edit so Publish has something to do (the resume step already published)
await page.getByRole('link', { name: 'Website Settings' }).click();
await page.getByLabel('Footer text').fill('Designed & built with care — tested.');
await saveBar().click();
await page.waitForTimeout(500);
await page.getByRole('button', { name: 'Publish', exact: true }).click();
await page.waitForTimeout(800);
check('publish applies footer edit', (await draftState()).published.settings.footerText.endsWith('tested.'));
check('publish → everything published', (await page.getByText('Everything is published').count()) > 0);
const pub = await ctx.newPage();
await pub.goto(BASE + '/');
await pub.waitForSelector('#main');
await pub.waitForTimeout(800);
check('public hero shows new title', (await pub.getByText('Data Analytics & Cloud Engineer').count()) > 0);
check('public shows 5 projects', (await pub.locator('#projects article').count()) === 5);
check('public shows 7 certificates', (await pub.locator('#certificates li').count()) === 7);
const resumeHref = await pub.locator('a:has-text("Download Resume")').first().getAttribute('href');
const resumeName = await pub.locator('a:has-text("Download Resume")').first().getAttribute('download');
check('Download Resume uses the latest uploaded resume', resumeHref?.startsWith('blob:') && resumeName === 'Niranjana_CV_2026.pdf', `${resumeHref?.slice(0, 20)} ${resumeName}`);
check('LinkedIn link appears in hero', (await pub.locator('#top a[href="https://www.linkedin.com/in/example"]').count()) === 1);
await pub.goto(BASE + '/projects/azure-notification-hub');
await pub.waitForTimeout(1500);
check('new project page exists', (await pub.getByRole('heading', { level: 1, name: 'Azure Notification Hub' }).count()) === 1);
await pub.close();

// ── persistence after refresh ──
await page.reload();
await page.getByRole('heading', { name: 'Website Settings' }).waitFor();
check('still signed in after refresh', true);
st = await draftState();
check('content persists after refresh', st.published.projects.length === 5 && st.published.profile.title === 'Data Analytics & Cloud Engineer');
const mediaOk = await page.evaluate(async (ref) => {
  const m = await import('/src/services/media.ts');
  const r = await m.resolveMedia(ref);
  return !r.missing && !!r.url;
}, st.published.profile.profileImage);
check('uploaded images persist after refresh (IndexedDB)', mediaOk);

// ── media library ──
await page.goto(BASE + '/admin/media');
await page.getByRole('heading', { name: 'Images & Media' }).waitFor();
await page.waitForTimeout(800);
const tiles = await page.locator('main ul li').count();
check('media library lists uploads', tiles >= 6, `${tiles} items`);
await page.getByRole('button', { name: /^Unused/ }).click();
await page.waitForTimeout(300);
const unusedBtn = page.getByRole('button', { name: /Delete unused \(\d+\)/ });
if (await unusedBtn.count()) {
  await unusedBtn.click();
  await confirmDialog('Delete unused').click();
  await page.waitForTimeout(800);
  check('delete unused files', (await page.getByRole('button', { name: /Delete unused/ }).count()) === 0);
} else check('delete unused files (none to delete)', true);
await shot(page, 'admin-media');

// ── settings: export → reset → import ──
await page.goto(BASE + '/admin/settings');
await page.getByRole('heading', { name: 'Website Settings' }).waitFor();
const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export JSON backup' }).click()]);
const backupPath = join(OUT ?? tmpdir(), 'portfolio-backup-test.json'); // never inside the project (Vite watches it)
await download.saveAs(backupPath);
check('export JSON backup downloads', download.suggestedFilename().startsWith('portfolio-backup-'));
await page.getByRole('button', { name: 'Reset to demo content' }).click();
await confirmDialog('Reset everything').click();
await page.waitForTimeout(800);
st = await draftState();
check('reset restores demo content', st.published.projects.length === 4 && st.published.profile.title === 'Data Analytics & Cloud Solutions');
await page.locator('input[type="file"][accept*="json"]').setInputFiles(backupPath);
await confirmDialog('Restore backup').click();
await page.waitForTimeout(1500);
st = await draftState();
check('import restores content', st.published.projects.length === 5 && st.published.profile.title === 'Data Analytics & Cloud Engineer');
const restoredMedia = await page.evaluate(async (ref) => !(await (await import('/src/services/media.ts')).resolveMedia(ref)).missing, st.published.profile.profileImage);
check('import restores uploaded images', restoredMedia);
await shot(page, 'admin-settings');

// ── logout / login ──
await page.getByRole('button', { name: 'Logout' }).click();
await page.getByRole('heading', { name: /Welcome back/ }).waitFor();
check('logout → sign-in screen', true);
await page.getByLabel('Password', { exact: true }).fill('wrong-password');
await page.getByRole('button', { name: 'Sign in' }).click();
check('wrong password rejected', (await page.getByRole('alert').innerText()).includes('isn’t right'));
await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('heading', { name: /Good (morning|afternoon|evening)/ }).waitFor();
check('correct password signs in', true);

// ── mobile admin ──
// a fresh context has its own storage, so set up a password again
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mp = await mctx.newPage();
await mp.goto(BASE + '/admin');
await mp.getByLabel('New password').fill(PASSWORD);
await mp.getByLabel('Confirm password').fill(PASSWORD);
await mp.getByRole('button', { name: /Create password/ }).click();
await mp.getByRole('heading', { name: /Good/ }).waitFor();
for (const path of ['/admin', '/admin/profile', '/admin/projects', '/admin/projects/prj_healthguard', '/admin/certificates', '/admin/skills', '/admin/media', '/admin/settings', '/admin/preview']) {
  await mp.goto(BASE + path);
  await mp.waitForTimeout(900);
  const ov = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`mobile admin no overflow ${path}`, ov <= 0, `${ov}px`);
  if (OUT && ['/admin', '/admin/projects', '/admin/projects/prj_healthguard'].includes(path)) await mp.screenshot({ path: join(OUT, `admin-mobile${path.replaceAll('/', '-')}.png`) });
}
await mp.getByRole('button', { name: 'Open admin menu' }).click();
await mp.waitForTimeout(600);
check('mobile admin drawer opens', (await mp.getByRole('dialog', { name: 'Admin menu' }).count()) === 1);
if (OUT) await mp.screenshot({ path: join(OUT, 'admin-mobile-drawer.png') });
await mp.getByRole('dialog', { name: 'Admin menu' }).getByRole('link', { name: 'Certificates' }).click();
await mp.waitForTimeout(1200);
const drawerLeft = await mp.getByRole('dialog', { name: 'Admin menu' }).count();
check('mobile drawer navigates + closes', mp.url().endsWith('/admin/certificates') && drawerLeft === 0, `${mp.url()} · drawer dialogs: ${drawerLeft}`);
await mctx.close();

const relevant = errors.filter((e) => !/Failed to load resource/.test(e));
check('no uncaught errors in admin', relevant.length === 0, relevant.slice(0, 3).join(' | '));

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll admin checks passed');
process.exit(failed ? 1 : 0);
