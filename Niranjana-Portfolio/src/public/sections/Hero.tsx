import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Download, Mail } from 'lucide-react';
import type { PortfolioContent } from '@/data/types';
import { Icon } from '@/components/icons';
import { ButtonLink } from '@/components/ui/Button';
import { RevealText } from '@/components/ui/Reveal';
import { MediaImage } from '@/components/ui/MediaImage';
import { Blob, Sparkle } from '@/components/decor/Decor';
import { useMedia } from '@/services/media';
import { easeLux } from '@/theme/motion';
import { isSafeUrl } from '@/lib/format';

const ease = { duration: 1, ease: easeLux };

export function Hero({ content, introDelay = 0 }: { content: PortfolioContent; introDelay?: number }) {
  const { profile, socials, skills } = content;
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const resume = useMedia(profile.resume);

  // scroll: portrait drifts up and fades slightly
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);

  // pointer: a soft lavender spotlight that follows the cursor (fine pointers only)
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 80, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 80, damping: 20, mass: 0.6 });
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || reduce) return;
    const r = ref.current!.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  const heroSocials = socials.filter((s) => s.showInHero && s.url && isSafeUrl(s.url));
  const floatSkills = skills.flatMap((c) => c.skills).slice(0, 3);
  const d = introDelay;
  const [first, ...rest] = profile.shortName.split(' ');

  return (
    <section
      ref={ref}
      id="top"
      onPointerMove={onMove}
      className="grain relative isolate overflow-hidden pb-20 pt-28 sm:pt-32 lg:min-h-[100svh] lg:pb-24 lg:pt-36"
      aria-label="Introduction"
    >
      {/* background */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--ivory)_0%,#fffaf3_60%,var(--ivory)_100%)]" aria-hidden />
      <Blob className="-left-32 top-10 -z-10 size-[26rem] bg-pink/80" duration={26} />
      <Blob className="-right-24 top-1/3 -z-10 size-[30rem] bg-lavender" duration={30} drift={24} />
      <Blob className="bottom-0 left-1/3 -z-10 size-[22rem] bg-butter/90" duration={24} />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -z-10 hidden size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(221_213_242/0.55),transparent_65%)] md:block"
        style={{ left: sx, top: sy }}
      />

      <div className="container-lux grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        {/* text */}
        <motion.div style={{ y: textY }} className="relative order-2 lg:order-1">
          <motion.p
            className="eyebrow mb-6 flex items-center gap-3"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ease, delay: d + 0.1 }}
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#9cc49a] opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-[#8db98a]" />
            </span>
            {profile.availability}
          </motion.p>

          <RevealText
            as="p"
            text="Hello, I’m"
            animateOnMount
            delay={d + 0.15}
            className="font-display text-[clamp(1.6rem,3.4vw,2.4rem)] italic leading-none text-brown"
          />
          <h1 className="display-xl mt-2">
            <RevealText as="span" text={`${first}${rest.length ? ' ' + rest.join(' ') : ''}`} animateOnMount delay={d + 0.3} className="inline" srText={false} />
            <motion.span
              className="inline-block text-accent"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...ease, delay: d + 0.9 }}
              aria-hidden
            >
              .
            </motion.span>
            <span className="sr-only">{profile.fullName}</span>
          </h1>

          <motion.div
            className="mt-6 flex items-center gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ...ease, delay: d + 0.7 }}
          >
            <span className="h-px w-12 bg-brown/40" aria-hidden />
            <p className="font-serif text-[clamp(1.05rem,2vw,1.4rem)] text-ink">{profile.title}</p>
          </motion.div>

          <motion.p
            className="mt-7 max-w-xl font-display text-[clamp(1.35rem,2.4vw,1.85rem)] italic leading-snug text-ink-soft"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ease, delay: d + 0.85 }}
          >
            “{profile.tagline}”
          </motion.p>

          <motion.p
            className="lede mt-5 max-w-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ease, delay: d + 1 }}
          >
            {profile.heroIntro}
          </motion.p>

          <motion.div
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ease, delay: d + 1.15 }}
          >
            <ButtonLink href="#projects" size="lg" iconRight={<ArrowDown className="size-4" />} onClick={scrollTo('projects')}>
              View My Projects
            </ButtonLink>
            {resume.url && (
              <ButtonLink
                href={resume.url}
                download={profile.resumeFileName || 'resume.pdf'}
                variant="secondary"
                size="lg"
                icon={<Download className="size-4" />}
              >
                Download Resume
              </ButtonLink>
            )}
            <ButtonLink href="#contact" variant="soft" size="lg" icon={<Mail className="size-4" />} onClick={scrollTo('contact')}>
              Contact Me
            </ButtonLink>
          </motion.div>

          {heroSocials.length > 0 && (
            <motion.ul
              className="mt-9 flex flex-wrap items-center gap-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ ...ease, delay: d + 1.3 }}
            >
              {heroSocials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url}
                    target={s.url.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="link-lux group inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink"
                  >
                    <Icon name={s.icon} className="size-4" />
                    {s.label}
                    <ArrowUpRight className="size-3.5 opacity-50 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </motion.ul>
          )}
        </motion.div>

        {/* portrait */}
        <motion.div style={{ y: portraitY }} className="relative order-1 mx-auto w-full max-w-[15.5rem] sm:max-w-[21rem] lg:order-2 lg:max-w-[26rem]">
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.3, ease: easeLux, delay: d + 0.2 }}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              {/* arch frame */}
              <div className="absolute -inset-3 rounded-t-[999px] rounded-b-[2.25rem] border border-accent/40" aria-hidden />
              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-[linear-gradient(160deg,var(--lavender)_0%,var(--pink)_55%,var(--butter)_100%)] shadow-[var(--shadow-lift)]">
                <MediaImage
                  src={profile.heroImage || profile.profileImage}
                  alt={`Portrait of ${profile.fullName}`}
                  eager
                  preview={false}
                  className="aspect-[4/5]"
                  imgClassName="object-cover object-top mix-blend-multiply"
                />
              </div>
            </motion.div>
          </motion.div>

          <Sparkle className="-left-3 top-10 size-6 text-accent" delay={d + 1.2} />
          <Sparkle className="-right-2 top-1/2 size-4 text-[#d9c37e]" delay={d + 1.4} />
          <Sparkle className="bottom-8 left-1/4 size-3 text-accent" delay={d + 1.6} />

          {/* floating skill chips */}
          {floatSkills.map((s, i) => (
            <motion.div
              key={s.id}
              className={[
                'absolute hidden items-center gap-2 rounded-full border border-white/80 bg-white/85 px-3.5 py-2 text-xs font-medium shadow-[var(--shadow-soft)] backdrop-blur sm:flex',
                i === 0 && '-left-10 top-[18%]',
                i === 1 && '-right-8 top-[42%]',
                i === 2 && '-left-6 bottom-[14%]',
              ]
                .filter(Boolean)
                .join(' ')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: reduce ? 0 : [0, -6, 0] }}
              transition={{
                opacity: { delay: d + 1.3 + i * 0.15, duration: 0.8 },
                y: { delay: d + 1.3 + i * 0.15, duration: 5 + i, repeat: Infinity, ease: 'easeInOut' },
              }}
              aria-hidden
            >
              <span className="grid size-6 place-items-center rounded-full bg-lavender">
                <Icon name={s.icon} className="size-3.5 text-accent-ink" />
              </span>
              {s.name}
            </motion.div>
          ))}
        </motion.div>
      </div>

      <motion.a
        href="#about"
        onClick={scrollTo('about')}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.7rem] uppercase tracking-[0.25em] text-brown lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: d + 1.8, duration: 1 }}
      >
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-brown/60"
            animate={reduce ? undefined : { y: ['-100%', '200%'] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </motion.a>
    </section>
  );
}

export function scrollTo(id: string) {
  return (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', `#${id}`);
  };
}
