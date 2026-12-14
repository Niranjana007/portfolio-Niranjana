import { motion } from 'framer-motion';
import { easeLux } from '@/theme/motion';
import { draw } from '@/components/decor/Decor';

/** Premium intro: a monogram drawn inside a fine ring, then the curtain lifts. */
export function Loader({ monogram, name }: { monogram: string; name: string }) {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ivory"
      initial={{ y: 0 }}
      exit={{ y: '-100%', transition: { duration: 1.05, ease: easeLux, delay: 0.1 } }}
      role="status"
      aria-label="Loading portfolio"
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,var(--lavender),transparent_70%)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
      />
      <motion.div className="relative flex flex-col items-center" exit={{ opacity: 0, y: -20, transition: { duration: 0.5 } }}>
        <div className="relative size-32">
          <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r="56" fill="none" stroke="var(--line)" strokeWidth="1" />
            <motion.circle
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.4"
              strokeLinecap="round"
              variants={draw}
              initial="hidden"
              animate="show"
              transition={{ duration: 1.6, ease: easeLux }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
            <motion.span
              className="font-display text-5xl italic text-ink"
              initial={{ y: '110%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 1.1, ease: easeLux, delay: 0.25 }}
            >
              {monogram}
            </motion.span>
          </div>
          <motion.svg
            viewBox="0 0 24 24"
            className="absolute -right-1 top-2 size-4 text-accent"
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 1, ease: easeLux }}
            aria-hidden
          >
            <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" fill="currentColor" />
          </motion.svg>
        </div>
        <motion.p
          className="eyebrow mt-8"
          initial={{ opacity: 0, letterSpacing: '0.5em' }}
          animate={{ opacity: 1, letterSpacing: '0.28em' }}
          transition={{ duration: 1.4, ease: easeLux, delay: 0.5 }}
        >
          {name}
        </motion.p>
        <div className="mt-5 h-px w-40 overflow-hidden bg-line">
          <motion.div
            className="h-full origin-left bg-brown/60"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.5, ease: easeLux, delay: 0.2 }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
