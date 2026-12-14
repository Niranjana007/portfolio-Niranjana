import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { emphasis } from '@/lib/format';
import { easeLux, fadeUp, inView, stagger } from '@/theme/motion';

type Tag = 'div' | 'section' | 'li' | 'ul' | 'ol' | 'p' | 'article' | 'span' | 'header';

/** Fades + lifts its children into view once, when scrolled to. */
export function Reveal({
  children,
  className,
  delay = 0,
  as = 'div',
  variants = fadeUp,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: Tag;
  variants?: Variants;
}) {
  const M = motion[as];
  return (
    <M
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={inView}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </M>
  );
}

/** Staggers direct motion children (use <RevealItem>) as the group scrolls into view. */
export function RevealGroup({
  children,
  className,
  gap = 0.08,
  delay = 0,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  gap?: number;
  delay?: number;
  as?: Tag;
}) {
  const M = motion[as];
  return (
    <M className={className} variants={stagger(gap, delay)} initial="hidden" whileInView="show" viewport={inView}>
      {children}
    </M>
  );
}

export function RevealItem({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: Tag }) {
  const M = motion[as];
  return (
    <M className={className} variants={fadeUp}>
      {children}
    </M>
  );
}

const word: Variants = {
  hidden: { y: '115%', rotate: 2 },
  show: { y: '0%', rotate: 0, transition: { duration: 1.05, ease: easeLux } },
};

/**
 * Word-by-word masked reveal for headings. Supports *italic accent* markup.
 * `animateOnMount` plays immediately (hero) instead of on scroll.
 */
export function RevealText({
  text,
  className,
  as = 'h2',
  delay = 0,
  gap = 0.06,
  animateOnMount = false,
  srText = true,
}: {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  delay?: number;
  gap?: number;
  animateOnMount?: boolean;
  /** Render the plain text for screen readers (the animated words are aria-hidden). */
  srText?: boolean;
}) {
  const M = motion[as];
  const trigger = animateOnMount ? { animate: 'show' } : { whileInView: 'show', viewport: inView };

  // Tokenise into words (with their emphasis) and spaces, then glue together pieces that
  // touch — e.g. "*building*." — so punctuation never wraps onto its own line.
  type Piece = { text: string; em: boolean };
  const groups: (Piece[] | ' ')[] = [];
  let current: Piece[] | null = null;
  for (const seg of emphasis(text)) {
    for (const part of seg.text.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        current = null;
        groups.push(' ');
      } else {
        if (!current) groups.push((current = []));
        current.push({ text: part, em: seg.em });
      }
    }
  }

  return (
    <M className={className} variants={stagger(gap, delay)} initial="hidden" {...trigger}>
      {srText && <span className="sr-only">{text.replace(/\*/g, '')}</span>}
      {groups.map((g, gi) =>
        g === ' ' ? (
          <span key={gi}> </span>
        ) : (
          <span key={gi} className="inline-block whitespace-nowrap" aria-hidden>
            {g.map((piece, pi) => (
              <span key={pi} className="inline-block pb-[0.12em] -mb-[0.12em] align-bottom [overflow-x:visible] [overflow-y:clip]">
                <motion.span className={piece.em ? 'italic-accent inline-block' : 'inline-block'} variants={word}>
                  {piece.text}
                </motion.span>
              </span>
            ))}
          </span>
        ),
      )}
    </M>
  );
}

/** Static version of the *italic* markup for places that don't animate. */
export function Emphasis({ text }: { text: string }) {
  return (
    <>
      {emphasis(text).map((s, i) =>
        s.em ? (
          <em key={i} className="italic-accent">
            {s.text}
          </em>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}
