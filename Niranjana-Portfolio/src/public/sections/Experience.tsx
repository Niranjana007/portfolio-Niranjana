import { useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Briefcase, FileText, MapPin } from 'lucide-react';
import type { Experience as Exp, PortfolioContent } from '@/data/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { Chip } from '@/components/ui/Chip';
import { Modal } from '@/components/ui/Modal';
import { MediaViewer, OpenOriginal } from '@/components/ui/MediaViewer';
import { formatRange } from '@/lib/format';
import { tintAt, tintBg } from '@/theme/tokens';
import { cn } from '@/lib/cn';

export function Experience({ content }: { content: PortfolioContent }) {
  const items = content.experience;
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const [doc, setDoc] = useState<Exp | null>(null);

  return (
    <section id="experience" className="relative bg-white py-24 md:py-32" aria-label="Experience">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ivory to-white" aria-hidden />
      <div className="container-lux relative">
        <SectionHeading
          index="02"
          eyebrow="Experience"
          title="Where I’ve been *building*."
          lede="Hands-on work across cloud integration and applied machine learning."
        />

        {items.length === 0 ? (
          <p className="rounded-2xl bg-cream p-8 text-center text-ink-soft">Experience will appear here soon.</p>
        ) : (
          <ol ref={ref} className="relative ml-2 md:ml-0">
            {/* track + animated progress line */}
            <span className="absolute left-[11px] top-3 bottom-3 w-px bg-line md:left-[calc(12rem+11px)]" aria-hidden />
            <motion.span
              className="absolute left-[11px] top-3 bottom-3 w-px origin-top bg-gradient-to-b from-accent via-[#e8b8c4] to-[#b5d1b0] md:left-[calc(12rem+11px)]"
              style={{ scaleY: line }}
              aria-hidden
            />
            {items.map((e, i) => (
              <li key={e.id} className="relative grid gap-4 pb-14 pl-12 last:pb-0 md:grid-cols-[12rem_1fr] md:gap-0 md:pl-0">
                <Reveal className="md:pr-10 md:pt-1 md:text-right">
                  <p className="font-display text-lg italic text-accent-ink">{formatRange(e.start, e.end, e.current)}</p>
                  {e.location && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-soft md:justify-end">
                      <MapPin className="size-3" /> {e.location}
                    </p>
                  )}
                </Reveal>

                <span
                  className={cn(
                    'absolute left-0 top-1 grid size-6 place-items-center rounded-full border-4 border-white shadow-[0_0_0_1px_var(--line)] md:left-[12rem]',
                    tintBg[tintAt(i + 1)],
                  )}
                  aria-hidden
                >
                  <span className="size-1.5 rounded-full bg-ink/60" />
                </span>

                <Reveal delay={0.1} className="md:pl-12">
                  <article className="group rounded-[1.5rem] border border-line bg-ivory/70 p-6 transition-[box-shadow,transform,background-color] duration-700 ease-[var(--ease-lux)] hover:-translate-y-1 hover:bg-white hover:shadow-[var(--shadow-lift)] sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="display-md">{e.company}</h3>
                        <p className="mt-1 text-[0.95rem] text-ink">
                          {e.role}
                          {e.team && <span className="text-ink-soft"> · {e.team}</span>}
                        </p>
                      </div>
                      <span className={cn('hidden size-11 place-items-center rounded-full transition-transform duration-700 group-hover:rotate-[-8deg] sm:grid', tintBg[tintAt(i + 1)])}>
                        <Briefcase className="size-4.5 text-ink/70" strokeWidth={1.6} />
                      </span>
                    </div>
                    {e.summary && <p className="mt-4 text-ink-soft">{e.summary}</p>}
                    {e.bullets.length > 0 && (
                      <ul className="mt-5 space-y-2.5">
                        {e.bullets.map((b, bi) => (
                          <li key={bi} className="flex gap-3 text-[0.95rem] leading-relaxed">
                            <span className="mt-[0.6rem] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {(e.tech.length > 0 || e.document) && (
                      <div className="mt-6 flex flex-wrap items-center gap-2">
                        {e.tech.map((t) => (
                          <Chip key={t}>{t}</Chip>
                        ))}
                        {e.document && (
                          <button
                            onClick={() => setDoc(e)}
                            className="link-lux mt-2 inline-flex items-center gap-1.5 text-left text-sm font-medium text-accent-ink sm:ml-auto sm:mt-0"
                          >
                            <FileText className="size-4" /> {e.documentLabel || 'View document'}
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        )}
      </div>

      <Modal
        open={!!doc}
        onClose={() => setDoc(null)}
        title={doc ? `${doc.company} — ${doc.documentLabel || 'Document'}` : ''}
        size="lg"
        footer={doc && <OpenOriginal src={doc.document} />}
      >
        {doc && <MediaViewer src={doc.document} title={`${doc.company} document`} />}
      </Modal>
    </section>
  );
}
