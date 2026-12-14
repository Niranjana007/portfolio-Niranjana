import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { easeLux, inView } from '@/theme/motion';
import { Reveal, RevealText } from './Reveal';

/** Editorial section header: "01 — About" eyebrow, revealed serif title, optional lede. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  lede,
  align = 'left',
  className,
}: {
  index: string;
  eyebrow: string;
  title: string;
  lede?: string;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <header className={cn('mb-12 md:mb-16', align === 'center' && 'mx-auto text-center', className)}>
      <Reveal className={cn('mb-5 flex items-center gap-4', align === 'center' && 'justify-center')}>
        <span className="font-display text-lg italic text-accent-ink">{index}</span>
        <motion.span
          className="h-px w-10 origin-left bg-brown/40"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={inView}
          transition={{ duration: 1.1, ease: easeLux, delay: 0.15 }}
          aria-hidden
        />
        <span className="eyebrow">{eyebrow}</span>
      </Reveal>
      <RevealText as="h2" text={title} className={cn('display-lg max-w-4xl', align === 'center' && 'mx-auto')} />
      {lede && (
        <Reveal delay={0.2} className={cn('lede mt-6 max-w-2xl', align === 'center' && 'mx-auto')}>
          <p>{lede}</p>
        </Reveal>
      )}
    </header>
  );
}
