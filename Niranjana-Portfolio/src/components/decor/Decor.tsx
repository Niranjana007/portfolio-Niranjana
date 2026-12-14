/** Tasteful decorative elements: sparkles, organic blobs, line flourishes. All aria-hidden. */
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'framer-motion';
import { cn } from '@/lib/cn';

export function Sparkle({ className, delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={cn('pointer-events-none absolute', className)}
      aria-hidden
      initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
      animate={reduce ? { opacity: 0.9, scale: 1 } : { opacity: [0, 1, 0.75], scale: [0.4, 1.1, 1], rotate: 0 }}
      transition={{ duration: 1.6, delay, ease: 'easeOut' }}
    >
      <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" fill="currentColor" />
    </motion.svg>
  );
}

/** Soft blurred organic shape that drifts very slowly (one long, cheap transform loop). */
export function Blob({ className, duration = 22, drift = 18 }: { className?: string; duration?: number; drift?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={cn('pointer-events-none absolute rounded-[42%_58%_63%_37%/41%_44%_56%_59%] blur-2xl', className)}
      animate={reduce ? undefined : { x: [0, drift, -drift / 2, 0], y: [0, -drift / 1.5, drift / 2, 0], rotate: [0, 8, -4, 0] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

/** Element that moves at a different speed while the page scrolls. */
export function Parallax({ children, className, speed = 40 }: { children?: React.ReactNode; className?: string; speed?: number }) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -speed * 6]);
  const reduce = useReducedMotion();
  return (
    <motion.div aria-hidden className={cn('pointer-events-none absolute', className)} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  );
}

// framer-motion 11's typings mis-type SVG pathLength under @types/react 18 — runtime is fine.
export const draw = { hidden: { pathLength: 0 }, show: { pathLength: 1 } } as unknown as Variants;

/** Hand-drawn style underline flourish that draws itself in. */
export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 24" className={cn('pointer-events-none', className)} aria-hidden fill="none">
      <motion.path
        d="M2 16c38-10 76-12 112-6 30 5 64 6 104-6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        variants={draw}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
      />
    </svg>
  );
}

/** Elegant ornamental divider between sections. */
export function Divider({ className }: { className?: string }) {
  return (
    <div className={cn('container-lux flex items-center gap-5 text-accent/70', className)} aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-line to-line" />
      <svg viewBox="0 0 24 24" className="size-3">
        <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-line to-line" />
    </div>
  );
}
