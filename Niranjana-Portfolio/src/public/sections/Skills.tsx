import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import type { PortfolioContent } from '@/data/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { Icon } from '@/components/icons';
import { tintBg, tintDeep, type Tint } from '@/theme/tokens';
import { easeLux } from '@/theme/motion';
import { cn } from '@/lib/cn';

export function Skills({ content }: { content: PortfolioContent }) {
  const cats = content.skills.filter((c) => c.skills.length > 0);
  const [active, setActive] = useState<string>('all');
  const shown = active === 'all' ? cats : cats.filter((c) => c.id === active);

  return (
    <section id="skills" className="relative overflow-hidden bg-gradient-to-b from-ivory via-lavender/40 to-ivory py-24 md:py-32" aria-label="Skills and technologies">
      <div className="container-lux">
        <SectionHeading
          index="04"
          eyebrow="Skills & technologies"
          title="A toolkit for *data* and the *cloud*."
          lede="The languages, platforms and tools I reach for — grouped by where they fit in the work."
        />

        {cats.length > 1 && (
          <Reveal>
            <LayoutGroup>
              <div role="group" aria-label="Filter skills by category" className="-mx-1 mb-10 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                {[{ id: 'all', name: 'All' }, ...cats].map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={active === c.id}
                    onClick={() => setActive(c.id)}
                    className={cn(
                      'relative shrink-0 rounded-full px-5 py-2.5 text-sm transition-colors duration-300',
                      active === c.id ? 'text-ivory' : 'text-ink-soft hover:text-ink',
                    )}
                  >
                    {active === c.id && (
                      <motion.span layoutId="skill-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.5, ease: easeLux }} />
                    )}
                    <span className="relative">{c.name}</span>
                  </button>
                ))}
              </div>
            </LayoutGroup>
          </Reveal>
        )}

        {cats.length === 0 && <p className="rounded-2xl bg-cream p-8 text-center text-ink-soft">Skills will appear here soon.</p>}

        <div className="divide-y divide-line/80 border-y border-line/80">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((cat, ci) => (
              <motion.div
                key={cat.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.6, ease: easeLux }}
                className="grid gap-6 py-10 md:py-12 lg:grid-cols-[18rem_1fr] lg:gap-12"
              >
                <Reveal className="lg:pt-1">
                  <p className="font-display text-lg italic text-accent-ink">{String(ci + 1).padStart(2, '0')}</p>
                  <h3 className="display-md mt-1">{cat.name}</h3>
                  {cat.description && <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-soft">{cat.description}</p>}
                  <p className="eyebrow mt-4 !text-[0.62rem]">{cat.skills.length} skills</p>
                </Reveal>
                <motion.ul
                  className="flex flex-wrap gap-3"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
                >
                  {cat.skills.map((s) => (
                    <motion.li
                      key={s.id}
                      variants={{ hidden: { opacity: 0, y: 18, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: easeLux } } }}
                    >
                      <SkillCard name={s.name} icon={s.icon} note={s.note} tint={cat.tint} />
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function SkillCard({ name, icon, note, tint }: { name: string; icon: string; note: string; tint: Tint }) {
  return (
    <div className="group relative flex items-center gap-3.5 overflow-hidden rounded-[1.25rem] border border-white bg-white/85 py-3 pl-3 pr-5 shadow-[var(--shadow-soft)] backdrop-blur transition-[transform,box-shadow] duration-500 ease-[var(--ease-lux)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <div
        className={cn(
          'absolute inset-0 origin-left scale-x-0 transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-x-100',
          tintBg[tint],
        )}
        aria-hidden
      />
      <span
        className={cn(
          'relative grid size-11 shrink-0 place-items-center rounded-2xl transition-transform duration-500 ease-[var(--ease-lux)] group-hover:-rotate-6 group-hover:scale-105',
          tintDeep[tint],
        )}
      >
        <Icon name={icon} className="size-5 text-ink/75" />
      </span>
      <span className="relative min-w-0">
        <span className="block font-medium leading-snug text-ink">{name}</span>
        {note && <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">{note}</span>}
      </span>
    </div>
  );
}
