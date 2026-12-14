// Step-2 data-layer test: runs the real modules inside Chrome via the Vite dev server.
// Usage: node tests/data-layer.test.mjs   (with `npm run dev` on port 5173)
import { chromium } from 'playwright-core';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext();
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

let failed = 0;
const check = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};

const ready = () =>
  page.evaluate(async () => {
    const s = await import('/src/data/store.ts');
    s.initContentStore();
    for (let i = 0; i < 100 && s.contentStore.getState().status !== 'ready'; i++) await new Promise((r) => setTimeout(r, 30));
    const st = s.contentStore.getState();
    return {
      title: st.published.profile.title,
      draftTitle: st.draft.profile.title,
      projects: st.published.projects.length,
      certs: st.published.certificates.length,
      hasUnpublished: st.hasUnpublished,
      error: st.error,
    };
  });

await page.goto(BASE);
let s = await ready();
check('seed content loads', s.projects === 4 && s.certs === 6, JSON.stringify(s));

// draft → persists, published untouched
await page.evaluate(async () => {
  const { contentStore } = await import('/src/data/store.ts');
  await contentStore.saveDraft((d) => {
    d.profile.title = 'Draft Title';
  });
});
await page.reload();
s = await ready();
check('draft persists after refresh', s.draftTitle === 'Draft Title' && s.title !== 'Draft Title', JSON.stringify(s));
check('unpublished flag set', s.hasUnpublished === true);

// publish
await page.evaluate(async () => (await import('/src/data/store.ts')).contentStore.publish());
await page.reload();
s = await ready();
check('publish persists after refresh', s.title === 'Draft Title' && !s.hasUnpublished, JSON.stringify(s));

// uploads: image + pdf
const up = await page.evaluate(async () => {
  const media = await import('/src/services/media.ts');
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 500;
  const g = c.getContext('2d');
  g.fillStyle = '#F0EBFA';
  g.fillRect(0, 0, 800, 500);
  const png = await new Promise((r) => c.toBlob(r, 'image/png'));
  const imgFile = new File([png], 'test.png', { type: 'image/png' });
  const bad = media.validateFile(new File(['x'], 'x.txt', { type: 'text/plain' }), ['image']);
  const imgRef = await media.uploadMedia(imgFile);
  const pdfBlob = await (await fetch('/seed/certificates/power-bi-microsoft.pdf')).blob();
  const pdfRef = await media.uploadMedia(new File([pdfBlob], 'cert.pdf', { type: 'application/pdf' }));
  const { contentStore } = await import('/src/data/store.ts');
  await contentStore.saveDraft((d) => {
    d.profile.profileImage = imgRef;
    d.certificates[0].file = pdfRef;
  });
  return { imgRef, pdfRef, bad };
});
check('rejects unsupported file types', typeof up.bad === 'string', up.bad);

await page.reload();
await ready();
const res = await page.evaluate(async ({ imgRef, pdfRef }) => {
  const media = await import('/src/services/media.ts');
  const img = await media.resolveMedia(imgRef);
  const pdf = await media.resolveMedia(pdfRef);
  const seedPdf = await media.resolveMedia('/seed/certificates/google-ux-foundations.pdf');
  const { contentStore } = await import('/src/data/store.ts');
  const used = media.collectUsedMediaIds(contentStore.getState().draft);
  const list = await media.listMedia();
  // thumbnail is a real decodable image?
  const probe = async (u) => {
    if (!u) return 0;
    const im = new Image();
    im.src = u;
    await im.decode();
    return im.naturalWidth;
  };
  return {
    img: img.kind + ':' + !!img.url,
    pdfThumbW: await probe(pdf.thumbUrl),
    seedPdfThumbW: await probe(seedPdf.thumbUrl),
    usedCount: used.size,
    listCount: list.length,
  };
}, up);
check('uploaded image survives refresh', res.img === 'image:true', res.img);
check('uploaded PDF gets a preview image', res.pdfThumbW > 100, `width ${res.pdfThumbW}`);
check('bundled PDF preview renders', res.seedPdfThumbW > 100, `width ${res.seedPdfThumbW}`);
check('media usage tracked', res.usedCount === 2 && res.listCount === 2, JSON.stringify(res));

// export → reset → import
const backup = await page.evaluate(async () => {
  const b = await import('/src/services/backup.ts');
  const { blob } = await b.exportBackup();
  const text = await blob.text();
  await b.resetAll();
  const { contentStore } = await import('/src/data/store.ts');
  const media = await import('/src/services/media.ts');
  const afterReset = {
    title: contentStore.getState().published.profile.title,
    media: (await media.listMedia()).length,
  };
  const r = await b.importBackup(new File([text], 'backup.json', { type: 'application/json' }));
  const st = contentStore.getState();
  return {
    size: text.length,
    afterReset,
    imported: r.mediaCount,
    title: st.published.profile.title,
    draftImg: st.draft.profile.profileImage,
    hasUnpublished: st.hasUnpublished,
  };
});
check('reset restores demo content', backup.afterReset.title === 'Data Analytics & Cloud Solutions' && backup.afterReset.media === 0, JSON.stringify(backup.afterReset));
check('import restores content + media + draft', backup.title === 'Draft Title' && backup.imported === 2 && backup.draftImg.startsWith('media:') && backup.hasUnpublished, JSON.stringify(backup));

// bad import
const badImport = await page.evaluate(async () => {
  const b = await import('/src/services/backup.ts');
  try {
    await b.importBackup(new File(['{"hello":1}'], 'x.json'));
    return 'accepted';
  } catch (e) {
    return e.message;
  }
});
check('rejects invalid backup', badImport !== 'accepted', badImport);

// auth gate
const a = await page.evaluate(async () => {
  const { auth } = await import('/src/services/auth.ts');
  auth.resetCredential();
  let short = '';
  try {
    await auth.setPassword('short');
  } catch (e) {
    short = e.message;
  }
  await auth.setPassword('pastel-luxury-1');
  auth.logout();
  return {
    short,
    wrong: await auth.login('nope'),
    loggedAfterWrong: auth.isLoggedIn(),
    right: await auth.login('pastel-luxury-1'),
    loggedIn: auth.isLoggedIn(),
  };
});
check('auth: enforces minimum length', !!a.short, a.short);
check('auth: rejects wrong password', a.wrong === false && a.loggedAfterWrong === false);
check('auth: accepts right password', a.right === true && a.loggedIn === true);

// clean up so the user starts fresh
await page.evaluate(async () => {
  (await import('/src/services/backup.ts')).resetAll();
  (await import('/src/services/auth.ts')).auth.resetCredential();
});

check('no uncaught page errors', errors.length === 0, errors.join(' | '));
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll data-layer checks passed');
process.exit(failed ? 1 : 0);
