import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import type { PortfolioContent } from '@/data/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { MediaImage } from '@/components/ui/MediaImage';
import { Flourish, Sparkle } from '@/components/decor/Decor';
import { easeLux, inView } from '@/theme/motion';

export function About({ content }: { content: PortfolioContent }) {
  const { about, profile, education } = content;
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -40]);
  const latestEdu = education[0];

  return (
    <section id="about" className="relative py-24 md:py-32" aria-label="About me">
      <div className="container-lux">
        <SectionHeading index="01" eyebrow="About me" title={about.heading} />

        <div ref={ref} className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          {/* image column */}
          <div className="relative mx-auto w-full max-w-md lg:mx-0">
            <motion.div style={{ y: imgY }} className="relative">
              <motion.div
                className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-mint via-white to-blue"
                initial={{ clipPath: 'inset(12% 12% 12% 12% round 2rem)', opacity: 0 }}
                whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 2rem)', opacity: 1 }}
                viewport={inView}
                transition={{ duration: 1.3, ease: easeLux }}
              >
                <MediaImage
                  src={about.image || profile.profileImage}
                  alt={`${profile.fullName}`}
                  preview={false}
                  className="aspect-[4/5]"
                  imgClassName="object-top mix-blend-multiply transition-transform duration-[1.2s] hover:scale-[1.03]"
                />
              </motion.div>
              {latestEdu && (
                <Reveal
                  delay={0.3}
                  className="absolute -bottom-6 -right-2 max-w-[15rem] rounded-2xl border border-white bg-white/90 p-4 shadow-[var(--shadow-lift)] backdrop-blur sm:-right-8"
                >
                  <p className="eyebrow !text-[0.62rem]">Currently</p>
                  <p className="mt-1 font-display text-lg leading-tight">
                    {content.experience[0]?.role.replace(/\s*\(.*\)/, '') ?? latestEdu.degree}
                  </p>
                  <p className="text-xs text-ink-soft">{content.experience[0]?.company ?? latestEdu.institution}</p>
                </Reveal>
              )}
              <Sparkle className="-left-4 -top-4 size-7 text-accent" />
            </motion.div>
          </div>

          {/* text column */}
          <div>
            <Reveal>
              <p className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-snug text-ink">{about.intro}</p>
              <Flourish className="mt-3 h-5 w-44 text-accent" />
            </Reveal>
            <RevealGroup className="mt-6 space-y-5">
              {about.paragraphs.map((p, i) => (
                <RevealItem key={i} as="p" className="lede">
                  {p}
                </RevealItem>
              ))}
            </RevealGroup>

            {about.interests.length > 0 && (
              <Reveal className="mt-10">
                <h3 className="eyebrow mb-4">Technical interests</h3>
                <ul className="flex flex-wrap gap-2">
                  {about.interests.map((t, i) => (
                    <li
                      key={t}
                      className={[
                        'rounded-full px-4 py-2 text-sm text-ink transition-transform duration-500 hover:-translate-y-0.5',
                        ['bg-lavender', 'bg-pink', 'bg-mint', 'bg-butter', 'bg-blue', 'bg-peach'][i % 6],
                      ].join(' ')}
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {about.goals && (
              <Reveal className="relative mt-10 rounded-[1.5rem] bg-gradient-to-br from-butter to-peach/60 p-6 sm:p-8">
                <span className="absolute -top-5 left-6 font-serif text-6xl leading-none text-accent" aria-hidden>
                  “
                </span>
                <h3 className="eyebrow mb-3">Professional goal</h3>
                <p className="font-serif text-lg italic leading-relaxed text-ink">{about.goals}</p>
              </Reveal>
            )}
          </div>
        </div>

        {/* highlights */}
        {about.highlights.length > 0 && (
          <RevealGroup className="mt-24 grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line md:grid-cols-4">
            {about.highlights.map((h) => (
              <RevealItem key={h.label} className="bg-white p-6 text-center sm:p-8">
                <p className="font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none text-ink">{h.value}</p>
                <p className="mt-3 text-[0.82rem] text-ink-soft">{h.label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        )}

        {/* journey */}
        {about.journey.length > 0 && (
          <div className="mt-20">
            <Reveal>
              <h3 className="eyebrow mb-8">Career journey</h3>
            </Reveal>
            <div className="relative">
              <motion.div
                className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-line md:left-0 md:right-0 md:top-[7px] md:h-px md:w-full md:origin-left"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={inView}
                transition={{ duration: 1.6, ease: easeLux }}
                aria-hidden
              />
              <RevealGroup as="ul" className="relative grid gap-7 md:grid-flow-col md:auto-cols-fr md:gap-6" gap={0.12}>
                {about.journey.map((j) => (
                  <RevealItem as="li" key={j.id} className="relative pl-8 md:pl-0 md:pt-8">
                    <span
                      className="absolute left-0 top-1 size-[15px] rounded-full border-2 border-white bg-accent shadow-[0_0_0_4px_var(--lavender)] md:top-0"
                      aria-hidden
                    />
                    <p className="font-display text-2xl italic text-accent-ink">{j.year}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{j.label}</p>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
