import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useBlocker, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CloudUpload, ExternalLink, LogOut, Menu, RotateCcw, X } from 'lucide-react';
import { contentStore, useDraft, useHasUnpublished } from '@/data/store';
import { auth } from '@/services/auth';
import { Button } from '@/components/ui/Button';
import { initials } from '@/lib/format';
import { cn } from '@/lib/cn';
import { easeLux } from '@/theme/motion';
import { adminNav } from './nav';
import { unsaved, useAnyDirty } from './hooks/unsaved';
import { useConfirm } from './hooks/confirm';
import { useToast } from './hooks/toast';
import { openPreview } from './ui/pickers';

export default function AdminLayout({ onLogout }: { onLogout: () => void }) {
  const draft = useDraft();
  const hasUnpublished = useHasUnpublished();
  const anyDirty = useAnyDirty();
  const confirm = useConfirm();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    setDrawer(false);
    // block body on purpose: newer browsers return a Promise from scrollTo, which
    // React would mistake for an effect clean-up function
    window.scrollTo({ top: 0 });
  }, [pathname]);

  // ── Unsaved-changes protection: in-app navigation + tab close/reload ──
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      unsaved.any() &&
      currentLocation.pathname !== nextLocation.pathname &&
      !(nextLocation.state as { skipGuard?: boolean } | null)?.skipGuard,
  );
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    void confirm({
      title: 'Leave without saving?',
      message: 'You have unsaved changes on this page. If you leave now, they will be lost.',
      confirmLabel: 'Leave page',
      cancelLabel: 'Stay',
      danger: true,
    }).then((ok) => {
      if (ok) {
        unsaved.clearAll();
        blocker.proceed();
      } else blocker.reset();
    });
  }, [blocker, confirm]);
  useEffect(() => {
    if (!anyDirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [anyDirty]);

  const publish = async () => {
    if (anyDirty) {
      const ok = await confirm({
        title: 'Publish without this page’s edits?',
        message: 'This page has edits you haven’t saved yet. Publishing applies only saved changes. Save first if you want them included.',
        confirmLabel: 'Publish saved changes',
      });
      if (!ok) return;
    }
    setPublishing(true);
    try {
      await contentStore.publish();
      toast('Published — your portfolio now shows the latest saved changes in this browser.');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setPublishing(false);
    }
  };

  const discard = async () => {
    const ok = await confirm({
      title: 'Discard unpublished changes?',
      message: 'All saved-but-unpublished edits will be removed and the admin will go back to what’s currently live. This can’t be undone.',
      confirmLabel: 'Discard changes',
      danger: true,
    });
    if (!ok) return;
    unsaved.clearAll();
    await contentStore.discardDraft();
    toast('Unpublished changes discarded.', 'info');
  };


const logout = async () => {
  if (
    anyDirty &&
    !(await confirm({
      title: 'Log out with unsaved changes?',
      message: 'Edits on this page that haven’t been saved will be lost.',
      confirmLabel: 'Log out',
      danger: true,
    }))
  ) {
    return;
  }

  try {
    await auth.logout();
    unsaved.clearAll();
    onLogout();
    navigate('/admin', { replace: true });
  } catch (error) {
    toast((error as Error).message || 'Unable to log out.', 'error');
  }
};


  // Rendered twice (desktop sidebar + mobile drawer). Each copy needs its own layoutId:
  // a shared one makes the drawer's exit animation wait forever on the hidden twin.
  const sidebar = (where: 'side' | 'drawer') => (
    <div className="flex h-full flex-col">
      <Link to="/admin" className="flex items-center gap-3 px-2">
        <span className="grid size-10 place-items-center rounded-full border border-line bg-white font-display text-lg italic">{initials(draft.profile.fullName)}</span>
        <span>
          <span className="block font-display text-xl leading-none">{draft.profile.shortName}</span>
          <span className="eyebrow !text-[0.6rem]">Portfolio admin</span>
        </span>
      </Link>
      <nav className="mt-6 flex-1 space-y-4 overflow-y-auto pr-1" aria-label="Admin">
        {adminNav.map((g) => (
          <div key={g.group}>
            <p className="eyebrow mb-1 px-3 !text-[0.6rem]">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    end={it.end}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex h-9 items-center gap-3 rounded-full px-3 text-[0.86rem] transition-colors',
                        isActive ? 'text-ink' : 'text-ink-soft hover:bg-white hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive &&
                          (where === 'side' ? (
                            <motion.span layoutId="admin-nav-pill" className="absolute inset-0 rounded-full bg-lavender-deep/70" transition={{ duration: 0.45, ease: easeLux }} />
                          ) : (
                            <span className="absolute inset-0 rounded-full bg-lavender-deep/70" />
                          ))}
                        <it.icon className="relative size-4" strokeWidth={1.7} />
                        <span className="relative">{it.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-4 space-y-0.5 border-t border-line pt-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-3 rounded-full px-3 text-[0.88rem] text-ink-soft hover:bg-white hover:text-ink">
          <ExternalLink className="size-4" strokeWidth={1.7} /> View live site
        </a>
        <button onClick={logout} className="flex h-10 w-full items-center gap-3 rounded-full px-3 text-[0.88rem] text-ink-soft hover:bg-white hover:text-ink">
          <LogOut className="size-4" strokeWidth={1.7} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-svh bg-[linear-gradient(180deg,var(--ivory),#fbf7f2)]">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-cream/60 px-4 py-6 backdrop-blur lg:block">{sidebar('side')}</aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[70] lg:hidden" initial="c" animate="o" exit="c">
            <motion.div className="absolute inset-0 bg-[#efe8f5]/60 backdrop-blur-sm" variants={{ o: { opacity: 1 }, c: { opacity: 0 } }} onClick={() => setDrawer(false)} />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Admin menu"
              className="absolute inset-y-0 left-0 w-[86%] max-w-xs overflow-y-auto overscroll-contain bg-ivory px-4 py-6 shadow-[var(--shadow-lift)]"
              variants={{ o: { x: 0 }, c: { x: '-100%' } }}
              transition={{ duration: 0.5, ease: easeLux }}
            >
              <button onClick={() => setDrawer(false)} className="absolute right-4 top-6 grid size-10 place-items-center rounded-full border border-line bg-white" aria-label="Close menu" autoFocus>
                <X className="size-4" />
              </button>
              {sidebar('drawer')}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        {/* top bar */}
        <header className="sticky top-0 z-40 border-b border-line bg-ivory/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10">
            <button onClick={() => setDrawer(true)} className="grid size-10 place-items-center rounded-full border border-line bg-white lg:hidden" aria-label="Open admin menu">
              <Menu className="size-4" />
            </button>
            <div className="min-w-0 flex-1">
              {hasUnpublished ? (
                <p className="flex items-center gap-2 text-xs sm:text-sm">
                  <span className="size-2 shrink-0 rounded-full bg-[#e0a46a]" aria-hidden />
                  <span className="truncate">
                    Unpublished changes<span className="hidden sm:inline"> — saved as draft</span>
                  </span>
                </p>
              ) : (
                <p className="flex items-center gap-2 text-xs text-ink-soft sm:text-sm">
                  <span className="size-2 shrink-0 rounded-full bg-[#8db98a]" aria-hidden />
                  <span className="truncate">Everything is published</span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {hasUnpublished && (
                <Button variant="ghost" size="sm" onClick={discard} icon={<RotateCcw className="size-3.5" />} className="!px-3" aria-label="Discard unpublished changes">
                  <span className="hidden md:inline">Discard</span>
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={() => openPreview()} iconRight={<ArrowUpRight className="size-3.5" />} className="!px-3 sm:!px-4">
                Preview
              </Button>
              <Button size="sm" onClick={publish} loading={publishing} disabled={!hasUnpublished} icon={<CloudUpload className="size-3.5" />} className="!px-3 sm:!px-4">
                Publish
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
