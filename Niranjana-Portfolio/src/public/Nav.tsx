import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import type { PortfolioContent } from '@/data/types';
import { Icon } from '@/components/icons';
import { useMedia } from '@/services/media';
import { cn } from '@/lib/cn';
import { easeLux } from '@/theme/motion';
import { initials, isSafeUrl } from '@/lib/format';

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

/** Tracks which home section is in view (for the active nav underline). */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!enabled) return setActive('');
    const els = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.2, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
  return active;
}

export function Nav({ content }: { content: PortfolioContent }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onHome = pathname === '/';
  const active = useActiveSection(onHome);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  const resume = useMedia(content.profile.resume);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 480 && y > prev + 4 && !open);
    if (y < prev - 4) setHidden(false);
  });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    if (onHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', `#${id}`);
    } else navigate(`/#${id}`);
  };

  const monogram = initials(content.profile.fullName);
  const socials = content.socials.filter((s) => s.url && isSafeUrl(s.url));

  return (
    <>
      <motion.header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500',
          scrolled ? 'bg-ivory/80 shadow-[0_1px_0_var(--line)] backdrop-blur-xl' : 'bg-transparent',
        )}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.5, ease: easeLux }}
      >
        <nav className="container-lux flex h-[4.5rem] items-center justify-between gap-6" aria-label="Primary">
          <Link to="/" onClick={(e) => (onHome ? (e.preventDefault(), window.scrollTo({ top: 0, behavior: 'smooth' })) : undefined)} className="group flex items-center gap-3" aria-label={`${content.profile.fullName} — home`}>
            <span className="relative grid size-10 place-items-center rounded-full border border-line bg-white font-display text-lg italic transition-colors duration-500 group-hover:bg-lavender">
              {monogram}
            </span>
            <span className="hidden font-display text-xl leading-none sm:block">{content.profile.shortName}</span>
          </Link>

          <ul className="hidden items-center gap-7 lg:flex">
            {NAV_ITEMS.map((n) => (
              <li key={n.id}>
                <a
                  href={`/#${n.id}`}
                  onClick={go(n.id)}
                  aria-current={active === n.id ? 'true' : undefined}
                  className={cn('link-lux text-[0.86rem] transition-colors', active === n.id ? 'text-ink' : 'text-ink-soft hover:text-ink')}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {resume.url && (
              <a
                href={resume.url}
                download={content.profile.resumeFileName || 'resume.pdf'}
                className="hidden h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-[0.84rem] font-medium transition-colors duration-500 hover:border-accent hover:bg-lavender md:inline-flex"
              >
                <Download className="size-3.5" /> Resume
              </a>
            )}
            <button
              className="grid size-11 place-items-center rounded-full border border-line bg-white transition-colors hover:bg-lavender lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial="closed" animate="open" exit="closed">
            <motion.div
              className="absolute inset-0 bg-[#efe8f5]/60 backdrop-blur-sm"
              variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }}
              transition={{ duration: 0.4 }}
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.aside
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-ivory px-7 pb-10 pt-5 shadow-[var(--shadow-lift)]"
              variants={{ open: { x: 0 }, closed: { x: '100%' } }}
              transition={{ duration: 0.6, ease: easeLux }}
            >
              <div className="pointer-events-none absolute -right-20 top-24 size-72 rounded-full bg-lavender blur-3xl" aria-hidden />
              <div className="pointer-events-none absolute -left-16 bottom-10 size-60 rounded-full bg-pink blur-3xl" aria-hidden />
              <div className="relative flex items-center justify-between">
                <span className="eyebrow">Menu</span>
                <button
                  onClick={() => setOpen(false)}
                  className="grid size-11 place-items-center rounded-full border border-line bg-white transition-transform duration-500 hover:rotate-90"
                  aria-label="Close menu"
                  autoFocus
                >
                  <X className="size-5" />
                </button>
              </div>
              <motion.ul
                className="relative mt-10 space-y-1"
                variants={{ open: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } }, closed: {} }}
              >
                {NAV_ITEMS.map((n, i) => (
                  <motion.li
                    key={n.id}
                    variants={{ open: { opacity: 1, x: 0 }, closed: { opacity: 0, x: 30 } }}
                    transition={{ duration: 0.6, ease: easeLux }}
                  >
                    <a
                      href={`/#${n.id}`}
                      onClick={go(n.id)}
                      className="group flex items-baseline gap-4 border-b border-line/70 py-4"
                    >
                      <span className="w-6 font-display text-sm italic text-accent-ink">0{i + 1}</span>
                      <span className="font-display text-[2rem] leading-none transition-transform duration-500 group-hover:translate-x-1">
                        {n.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
              <motion.div
                className="relative mt-auto space-y-5 pt-10"
                variants={{ open: { opacity: 1, y: 0 }, closed: { opacity: 0, y: 10 } }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                {resume.url && (
                  <a
                    href={resume.url}
                    download={content.profile.resumeFileName || 'resume.pdf'}
                    className="flex h-12 items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-ivory"
                  >
                    <Download className="size-4" /> Download Resume
                  </a>
                )}
                <div className="flex flex-wrap gap-2">
                  {socials.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target={s.url.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm"
                    >
                      <Icon name={s.icon} className="size-4" /> {s.label}
                      <ArrowUpRight className="size-3.5 opacity-60" />
                    </a>
                  ))}
                </div>
              </motion.div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
