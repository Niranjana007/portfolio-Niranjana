import { useEffect, useState } from 'react';
import { Link, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, X } from 'lucide-react';
import { exitPreviewMode, isPreviewMode, useSiteContent, useStoreStatus } from '@/data/store';
import { initials } from '@/lib/format';
import { pageTransition } from '@/theme/motion';
import { Loader } from './Loader';
import { Nav } from './Nav';
import { Footer } from './Footer';
import { IntroDelayContext } from './introDelay';

const SEEN_KEY = 'nt-portfolio:intro-seen';
const MIN_LOADER_MS = 1900;

function shouldShowLoader(enabled: boolean) {
  if (!enabled) return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function PublicLayout() {
  const content = useSiteContent();
  const status = useStoreStatus();
  const location = useLocation();
  const outlet = useOutlet();
  const preview = isPreviewMode();

  const [showLoader] = useState(() => shouldShowLoader(content.settings.showLoader));
  const [loading, setLoading] = useState(showLoader);

  useEffect(() => {
    if (!loading) return;
    const started = performance.now();
    let cancelled = false;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => {
      const wait = Math.max(0, MIN_LOADER_MS - (performance.now() - started));
      setTimeout(() => {
        if (cancelled) return;
        setLoading(false);
        try {
          sessionStorage.setItem(SEEN_KEY, '1');
        } catch {
          /* ignore */
        }
      }, wait);
    });
    return () => {
      cancelled = true;
    };
  }, [loading]);

  const ready = status === 'ready' && !loading;

  return (
    <IntroDelayContext.Provider value={showLoader ? 0.55 : 0.1}>
      <a href="#main" className="sr-only z-[200] rounded-full bg-ink px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      <AnimatePresence>{(loading || status !== 'ready') && showLoader && <Loader key="loader" monogram={initials(content.profile.fullName)} name={content.profile.fullName} />}</AnimatePresence>

      {preview && <PreviewBanner />}

      {ready || (!showLoader && status === 'ready') ? (
        <>
          <Nav content={content} />
          <AnimatePresence mode="wait" initial={false} onExitComplete={() => !location.hash && window.scrollTo({ top: 0 })}>
            <motion.main
              id="main"
              key={location.pathname}
              variants={pageTransition}
              initial="initial"
              animate="enter"
              exit="exit"
              className="min-h-[60vh]"
            >
              {outlet}
            </motion.main>
          </AnimatePresence>
          <Footer content={content} />
        </>
      ) : null}
    </IntroDelayContext.Provider>
  );
}

function PreviewBanner() {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center gap-3 rounded-full border border-accent/40 bg-white/95 py-2 pl-4 pr-2 text-sm shadow-[var(--shadow-lift)] backdrop-blur">
      <Eye className="size-4 shrink-0 text-accent-ink" />
      <p className="min-w-0 flex-1 truncate">
        <strong className="font-medium">Preview</strong> — showing unpublished changes
      </p>
      <Link
        to="/?preview=off"
        reloadDocument
        onClick={() => exitPreviewMode()}
        className="shrink-0 rounded-full bg-lavender px-3 py-1.5 text-xs font-medium hover:bg-lavender-deep"
      >
        Exit preview
      </Link>
      <button onClick={() => setHidden(true)} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-ink/5" aria-label="Hide preview banner">
        <X className="size-3.5" />
      </button>
    </div>
  );
}
