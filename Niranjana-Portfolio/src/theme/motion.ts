import type { Transition, Variants } from 'framer-motion';

/** One easing curve for the whole site: slow-out, soft landing. */
export const easeLux = [0.22, 1, 0.36, 1] as const;

export const tSoft: Transition = { duration: 0.9, ease: easeLux };
export const tQuick: Transition = { duration: 0.45, ease: easeLux };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: tSoft },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: tSoft },
};

export const stagger = (gap = 0.08, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

/** Word-mask reveal used by RevealText. */
export const wordReveal: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 1, ease: easeLux } },
};

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 12 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.7, ease: easeLux } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.35, ease: easeLux } },
};

/** Viewport config for scroll reveals: fire once, a little before fully in view. */
export const inView = { once: true, margin: '0px 0px -12% 0px' } as const;
