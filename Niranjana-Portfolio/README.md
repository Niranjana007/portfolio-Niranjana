# Niranjana Thirunavukkarasu — Portfolio

A premium, pastel-editorial portfolio for **Data Analytics & Cloud Solutions**, with a complete
self-managed **admin portal** at `/admin`.

Built with React 18 · Vite 6 · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide icons ·
IndexedDB + localStorage (local-first, no paid backend).

> Full technical documentation: **`Niranjana-Portfolio-Technical-Documentation.pdf`** (in this folder;
> HTML source in `docs/`, rebuild with `node scripts/build-docs.mjs`).
>
> **Nothing has been deployed or put online.** “Publish” inside the admin only updates the live version
> in your own browser.

---

## 1. Requirements

- **Node.js 20 LTS or newer** (developed on Node 24) and npm
- Google Chrome (only needed for the automated browser tests)

## 2. Install & run

```bash
npm install          # install dependencies (re-creates node_modules)
npm run dev          # start at http://127.0.0.1:5173  (or the address Vite prints)
```

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Type-check and build the production site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript check only |
| `npm run previews` | Re-generate static previews for bundled PDFs/videos (dev server running) |
| `npm run test:data` / `test:public` / `test:admin` / `test:a11y` | Browser test suites (dev server running) |
| `npm run test:prod` | Production checks (after `npm run build` + `npx vite preview --port 4173`, with `BASE_URL=http://127.0.0.1:4173`) |

> If npm warns that `esbuild` install scripts were not run and the dev server fails to start,
> run `npm rebuild esbuild` (or `npm approve-scripts esbuild`) and try again.

## 3. Admin access

1. Open **`/admin`** (e.g. http://127.0.0.1:5173/admin).
2. On the first visit you create a password (8+ characters). It's stored hashed (PBKDF2) in this browser.
3. Edit anything → **Save changes** (saves a *draft*) → **Preview** → **Publish** (makes it live in this browser).
4. **Cancel** reverts unsaved form edits; **Discard** (top bar) throws away all unpublished draft changes.

Forgot the password? In the browser's developer console run
`localStorage.removeItem('nt-portfolio:admin-cred:v1')` and reload `/admin` to set a new one (content is kept).

> ⚠️ **Not real security.** The password check runs in the browser and can be bypassed by anyone with
> developer tools. It only keeps casual visitors out. Use server-side authentication before relying on it.

## 4. Where content lives (important)

- Text and settings → **localStorage**; uploaded images/PDFs/videos → **IndexedDB**, in *the browser you used*.
- Changes made in the admin are **not** shared with other visitors, other browsers or other devices, and they are
  **not** inside this project folder or the zip.
- To move edits to another browser/computer: **Admin → Website Settings → Export JSON backup**, then
  **Import backup** on the other machine.
- The starting (demo) content is in `src/data/seed.ts` and the files in `public/seed/`. A deployed site shows this
  seed content to visitors until a backend is connected (see the technical documentation, “Future backend”).

## 5. Deploy

`npm run build` produces a static site in `dist/`. Any static host works; SPA fallback configs are included:

- **Netlify** — build `npm run build`, publish `dist` (`public/_redirects` included)
- **Vercel** — framework “Vite” (`vercel.json` included)
- **Azure Static Web Apps** — app location `/`, output `dist` (`public/staticwebapp.config.json` included)

## 6. Moving to another laptop

1. Copy and unzip `Niranjana-Portfolio.zip`.
2. Install Node.js 20+.
3. In the folder: `npm install`, then `npm run dev`.
4. If you edited content in the admin on the old laptop, export a JSON backup there and import it on the new one.

## 7. Project structure (short)

```
src/
  app/          App shell, router
  theme/        design tokens, motion presets
  data/         content types, seed content, normaliser, central store
  services/     storage adapters (swap point for a backend), media, PDF, backup, auth
  components/   shared UI (Button, Modal, MediaImage, PdfViewer, Reveal…), icons, decor
  public/       loader, navigation, footer, sections/, pages/
  admin/        login, layout, hooks/, ui/, pages/
public/seed/    avatar, resume, certificates, project covers, demo video, previews
tests/          browser test suites (playwright-core + installed Chrome)
scripts/        generate-previews.mjs
docs/           HTML source of the technical documentation PDF
```
