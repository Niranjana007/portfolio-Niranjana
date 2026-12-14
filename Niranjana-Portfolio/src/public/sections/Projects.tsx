import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight, Github, Play, Star } from 'lucide-react';
import type { PortfolioContent, Project } from '@/data/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { MediaImage } from '@/components/ui/MediaImage';
import { Chip } from '@/components/ui/Chip';
import { tintBg } from '@/theme/tokens';
import { easeLux } from '@/theme/motion';
import { cn } from '@/lib/cn';
import { isSafeUrl } from '@/lib/format';

export function Projects({ content }: { content: PortfolioContent }) {
  const projects = content.projects;
  const categories = useMemo(() => [...new Set(projects.map((p) => p.category).filter(Boolean))], [projects]);
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? projects : projects.filter((p) => p.category === filter);
  // Feature the first project full-width when that keeps the 2-column grid balanced.
  const wideFirst = shown.length % 2 === 1 && !!shown[0]?.featured;

  return (
    <section id="projects" className="relative bg-white py-24 md:py-32" aria-label="Projects">
      <div className="container-lux">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="05"
            eyebrow="Selected work"
            title="Projects with *purpose*."
            lede="From healthcare AI to retail analytics — each project starts with a real question and ends with something useful."
            className="!mb-0"
          />
          {categories.length > 1 && (
            <Reveal>
              <LayoutGroup id="project-filter">
                <div role="group" aria-label="Filter projects by category" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                  {['All', ...categories].map((c) => (
                    <button
                      key={c}
                      aria-pressed={filter === c}
                      onClick={() => setFilter(c)}
                      className={cn(
                        'relative shrink-0 rounded-full border px-4 py-2 text-[0.84rem] transition-colors duration-300',
                        filter === c ? 'border-transparent text-ink' : 'border-line text-ink-soft hover:text-ink',
                      )}
                    >
                      {filter === c && (
                        <motion.span layoutId="proj-pill" className="absolute inset-0 rounded-full bg-lavender-deep" transition={{ duration: 0.5, ease: easeLux }} />
                      )}
                      <span className="relative">{c}</span>
                    </button>
                  ))}
                </div>
              </LayoutGroup>
            </Reveal>
          )}
        </div>

        <div className="mt-14">
          {shown.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-line bg-ivory p-12 text-center">
              <p className="font-display text-2xl">New work is on its way.</p>
              <p className="mt-2 text-sm text-ink-soft">Projects added in the admin portal will appear here.</p>
            </div>
          ) : (
            <motion.ul layout className="grid gap-6 md:grid-cols-2 md:gap-8">
              <AnimatePresence mode="popLayout">
                {shown.map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.9, ease: easeLux, delay: (i % 2) * 0.12 }}
                    className={cn(i === 0 && wideFirst && 'md:col-span-2')}
                  >
                    <ProjectCard project={p} wide={i === 0 && wideFirst} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </div>
    </section>
  );
}

export function ProjectCard({ project: p, wide = false }: { project: Project; wide?: boolean }) {
  const href = `/projects/${p.slug}`;
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-ivory transition-[transform,box-shadow] duration-700 ease-[var(--ease-lux)] hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)]',
        wide && 'md:grid md:grid-cols-[1.25fr_1fr]',
      )}
    >
      <Link to={href} className={cn('relative block overflow-hidden', tintBg[p.tint])} tabIndex={-1} aria-hidden>
        <MediaImage
          src={p.cover}
          alt=""
          className={cn('aspect-[16/10]', wide && 'md:aspect-auto md:h-full md:min-h-[26rem]')}
          imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.045]"
        />
        <div className="absolute left-4 top-4 flex gap-2">
          {p.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-ink backdrop-blur">
              <Star className="size-3 fill-[#e3c766] text-[#e3c766]" /> Featured
            </span>
          )}
          {p.demoVideo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-ink backdrop-blur">
              <Play className="size-3 fill-current" /> Demo
            </span>
          )}
        </div>
      </Link>

      <div className={cn('flex flex-1 flex-col p-6 sm:p-8', wide && 'md:justify-center md:p-10')}>
        <p className="eyebrow flex flex-wrap items-center gap-x-3">
          <span>{p.category}</span>
          {p.year && (
            <>
              <span className="size-1 rounded-full bg-brown/40" aria-hidden />
              <span>{p.year}</span>
            </>
          )}
        </p>
        <h3 className={cn('mt-3 font-display leading-[1.05] text-ink', wide ? 'text-[clamp(2rem,3.6vw,3rem)]' : 'text-[clamp(1.7rem,2.6vw,2.2rem)]')}>
          <Link to={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {p.title}
          </Link>
        </h3>
        {p.subtitle && <p className="mt-1 font-display text-lg italic text-accent-ink">{p.subtitle}</p>}
        <p className="mt-4 line-clamp-3 text-[0.95rem] leading-relaxed text-ink-soft">{p.summary}</p>
        {p.tech.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
            {p.tech.slice(0, wide ? 8 : 5).map((t) => (
              <li key={t}>
                <Chip>{t}</Chip>
              </li>
            ))}
            {p.tech.length > (wide ? 8 : 5) && (
              <li>
                <Chip>+{p.tech.length - (wide ? 8 : 5)}</Chip>
              </li>
            )}
          </ul>
        )}
        <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
          <Link to={href} className="inline-flex items-center gap-2 text-sm font-medium text-ink">
            <span className="link-lux">View details</span>
            <span className="grid size-8 place-items-center rounded-full bg-ink text-ivory transition-transform duration-500 group-hover:-rotate-45">
              <ArrowUpRight className="size-4 rotate-45" />
            </span>
          </Link>
          {p.githubUrl && isSafeUrl(p.githubUrl) && (
            <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="link-lux inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
              <Github className="size-4" /> GitHub
            </a>
          )}
          {p.liveUrl && isSafeUrl(p.liveUrl) && (
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="link-lux inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
              <ArrowUpRight className="size-4" /> Live demo
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
