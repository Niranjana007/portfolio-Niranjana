import { GraduationCap, MapPin } from 'lucide-react';
import type { PortfolioContent } from '@/data/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { tintAt, tintBg, tintDeep } from '@/theme/tokens';
import { cn } from '@/lib/cn';

export function Education({ content }: { content: PortfolioContent }) {
  const items = content.education;
  return (
    <section id="education" className="relative py-24 md:py-32" aria-label="Education">
      <div className="container-lux">
        <SectionHeading index="03" eyebrow="Education" title="Grounded in *learning*." />
        {items.length === 0 ? (
          <p className="rounded-2xl bg-cream p-8 text-center text-ink-soft">Education details will appear here soon.</p>
        ) : (
          <RevealGroup className="grid gap-6 md:grid-cols-2" gap={0.12}>
            {items.map((e, i) => {
              const tint = tintAt(i * 2);
              return (
                <RevealItem key={e.id}>
                  <article
                    className={cn(
                      'group relative h-full overflow-hidden rounded-[1.75rem] p-7 transition-[transform,box-shadow] duration-700 ease-[var(--ease-lux)] hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)] sm:p-9',
                      tintBg[tint],
                    )}
                  >
                    <div
                      className={cn(
                        'pointer-events-none absolute -right-16 -top-16 size-48 rounded-full opacity-70 transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:scale-125',
                        tintDeep[tint],
                      )}
                      aria-hidden
                    />
                    <div className="relative">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-display text-xl italic text-accent-ink">
                          {e.start}
                          {e.end && e.end !== e.start ? ` — ${e.end}` : ''}
                        </span>
                        <span className="grid size-11 place-items-center rounded-full bg-white/80">
                          <GraduationCap className="size-5 text-ink/70" strokeWidth={1.5} />
                        </span>
                      </div>
                      <p className="eyebrow mt-8">{e.degree}</p>
                      <h3 className="display-md mt-2">{e.field}</h3>
                      <p className="mt-4 font-medium text-ink">{e.institution}</p>
                      {e.location && (
                        <p className="mt-1 inline-flex items-center gap-1 text-sm text-ink-soft">
                          <MapPin className="size-3.5" /> {e.location}
                        </p>
                      )}
                      {e.description && <p className="mt-5 text-[0.95rem] leading-relaxed text-ink-soft">{e.description}</p>}
                      <div className="mt-6 flex flex-wrap items-center gap-2">
                        {e.showGrade && e.grade && (
                          <span className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium tracking-wide text-ivory">{e.grade}</span>
                        )}
                        {e.highlights.map((h) => (
                          <span key={h} className="rounded-full bg-white/80 px-3.5 py-1.5 text-xs text-ink-soft">
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </RevealItem>
              );
            })}
          </RevealGroup>
        )}
      </div>
    </section>
  );
}
