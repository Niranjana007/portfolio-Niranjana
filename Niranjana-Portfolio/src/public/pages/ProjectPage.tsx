import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Play } from 'lucide-react';
import { useSiteContent } from '@/data/store';
import type { Project } from '@/data/types';
import { useDocumentMeta } from '@/lib/useDocumentMeta';
import { ButtonLink } from '@/components/ui/Button';
import { MediaImage } from '@/components/ui/MediaImage';
import { Modal } from '@/components/ui/Modal';
import { MediaViewer } from '@/components/ui/MediaViewer';
import { Reveal, RevealGroup, RevealItem, RevealText } from '@/components/ui/Reveal';
import { Chip } from '@/components/ui/Chip';
import { Blob } from '@/components/decor/Decor';
import { useMedia } from '@/services/media';
import { tintBg } from '@/theme/tokens';
import { easeLux } from '@/theme/motion';
import { cn } from '@/lib/cn';
import { isSafeUrl } from '@/lib/format';
import NotFound from './NotFound';

export default function ProjectPage() {
  const { slug } = useParams();
  const content = useSiteContent();
  const index = content.projects.findIndex((p) => p.slug === slug);
  const project = content.projects[index];
  useDocumentMeta(
    project ? `${project.title} — ${content.profile.fullName}` : `Project not found — ${content.profile.fullName}`,
    project?.summary,
  );
  if (!project) return <NotFound />;
  const next = content.projects.length > 1 ? content.projects[(index + 1) % content.projects.length] : null;
  return <ProjectDetail project={project} next={next} />;
}

function ProjectDetail({ project: p, next }: { project: Project; next: Project | null }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const coverY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 90]);
  const coverScale = useTransform(scrollY, [0, 800], [1, reduce ? 1 : 1.06]);
  const [shot, setShot] = useState<number | null>(null);
  const video = useMedia(p.demoVideo);

  const facts = [
    { k: 'Category', v: p.category },
    { k: 'Year', v: p.year },
    { k: 'Context', v: p.context },
  ].filter((f) => f.v);

  return (
    <article>
      {/* hero */}
      <header className="relative overflow-hidden pb-14 pt-28 sm:pt-32">
        <Blob className="-right-20 top-10 -z-10 size-96 bg-lavender" />
        <Blob className="-left-24 top-40 -z-10 size-80 bg-pink/80" duration={28} />
        <div className="container-lux">
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: easeLux }}>
            <Link to="/#projects" className="group inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
              <span className="grid size-8 place-items-center rounded-full border border-line bg-white transition-transform duration-500 group-hover:-translate-x-0.5">
                <ArrowLeft className="size-3.5" />
              </span>
              <span className="link-lux">All projects</span>
            </Link>
          </motion.div>

          <motion.p
            className="eyebrow mt-10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: easeLux, delay: 0.1 }}
          >
            {p.category}
            {p.year && ` · ${p.year}`}
          </motion.p>
          <RevealText as="h1" text={p.title} animateOnMount delay={0.15} className="display-xl mt-4 max-w-5xl" />
          {p.subtitle && (
            <motion.p
              className="mt-4 font-display text-[clamp(1.4rem,2.6vw,2rem)] italic text-accent-ink"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: easeLux, delay: 0.45 }}
            >
              {p.subtitle}
            </motion.p>
          )}

          <motion.div
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: easeLux, delay: 0.6 }}
          >
            {p.demoVideo && (
              <ButtonLink href="#demo" icon={<Play className="size-4 fill-current" />} onClick={jump('demo')}>
                Watch demo
              </ButtonLink>
            )}
            {p.githubUrl && isSafeUrl(p.githubUrl) && (
              <ButtonLink href={p.githubUrl} external variant="secondary" icon={<Github className="size-4" />}>
                View on GitHub
              </ButtonLink>
            )}
            {p.liveUrl && isSafeUrl(p.liveUrl) && (
              <ButtonLink href={p.liveUrl} external variant="soft" iconRight={<ArrowUpRight className="size-4" />}>
                Live demo
              </ButtonLink>
            )}
          </motion.div>
        </div>
      </header>

      {/* cover */}
      <div className="container-lux">
        <motion.div
          className={cn('overflow-hidden rounded-[2rem]', tintBg[p.tint])}
          initial={{ clipPath: 'inset(8% 6% 8% 6% round 2rem)', opacity: 0 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0% round 2rem)', opacity: 1 }}
          transition={{ duration: 1.4, ease: easeLux, delay: 0.3 }}
        >
          <motion.div style={{ y: coverY, scale: coverScale }}>
            <MediaImage src={p.cover} alt={`${p.title} cover`} eager className="aspect-[16/10] md:aspect-[16/8]" />
          </motion.div>
        </motion.div>
      </div>

      {/* body */}
      <div className="container-lux grid gap-14 py-20 md:py-28 lg:grid-cols-[17rem_1fr] lg:gap-20">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <dl className="space-y-5 rounded-[1.5rem] border border-line bg-white p-6">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="eyebrow !text-[0.62rem]">{f.k}</dt>
                  <dd className="mt-1 text-sm text-ink">{f.v}</dd>
                </div>
              ))}
              {p.tech.length > 0 && (
                <div>
                  <dt className="eyebrow !text-[0.62rem]">Technologies</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => (
                      <Chip key={t} className="bg-ivory">
                        {t}
                      </Chip>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </Reveal>
        </aside>

        <div className="min-w-0 space-y-16">
          {p.overview && (
            <Block title="Overview">
              <p className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-snug text-ink">{p.overview}</p>
            </Block>
          )}
          {p.problem && (
            <Block title="Problem statement">
              <div className="rounded-[1.5rem] bg-pink/70 p-6 sm:p-8">
                <p className="lede !text-ink">{p.problem}</p>
              </div>
            </Block>
          )}
          {p.objectives.length > 0 && (
            <Block title="Objectives">
              <RevealGroup as="ul" className="grid gap-3 sm:grid-cols-2">
                {p.objectives.map((o, i) => (
                  <RevealItem as="li" key={i} className="flex gap-3 rounded-2xl border border-line bg-white p-5">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-mint text-xs font-medium">{i + 1}</span>
                    <span className="text-[0.95rem] leading-relaxed">{o}</span>
                  </RevealItem>
                ))}
              </RevealGroup>
            </Block>
          )}
          {p.methodology.length > 0 && (
            <Block title="Methodology">
              <RevealGroup as="ol" className="relative space-y-6 border-l border-line pl-8">
                {p.methodology.map((m, i) => (
                  <RevealItem as="li" key={i} className="relative">
                    <span className="absolute -left-[3rem] top-0 grid size-8 place-items-center rounded-full border border-line bg-white font-display text-sm italic text-accent-ink">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="pt-1 leading-relaxed">{m}</p>
                  </RevealItem>
                ))}
              </RevealGroup>
            </Block>
          )}
          {p.implementation && (
            <Block title="Implementation">
              <p className="lede">{p.implementation}</p>
            </Block>
          )}

          {p.demoVideo && (
            <Block title="Demo" id="demo">
              <div className={cn('overflow-hidden rounded-[1.75rem] p-2 sm:p-3', tintBg[p.tint])}>
                {video.url ? (
                  <video
                    src={video.url}
                    controls
                    playsInline
                    preload="metadata"
                    poster={video.thumbUrl || undefined}
                    className="aspect-video w-full rounded-[1.35rem] bg-ink/5 object-contain"
                    aria-label={`${p.title} demo video`}
                  />
                ) : (
                  <div className="aspect-video w-full animate-pulse rounded-[1.35rem] bg-white/60" />
                )}
              </div>
            </Block>
          )}

          {p.results.length > 0 && (
            <Block title="Results & outcomes">
              <RevealGroup as="ul" className="space-y-3">
                {p.results.map((r, i) => (
                  <RevealItem as="li" key={i} className="flex gap-4 rounded-2xl bg-butter/80 p-5">
                    <span className="font-display text-2xl italic leading-none text-accent-ink">✦</span>
                    <span className="leading-relaxed">{r}</span>
                  </RevealItem>
                ))}
              </RevealGroup>
            </Block>
          )}

          {p.screenshots.length > 0 && (
            <Block title="Screenshots">
              <RevealGroup className="grid gap-4 sm:grid-cols-2">
                {p.screenshots.map((s, i) => (
                  <RevealItem key={s.id}>
                    <button onClick={() => setShot(i)} className="group block w-full overflow-hidden rounded-2xl border border-line bg-white text-left">
                      <MediaImage
                        src={s.ref}
                        alt={s.caption || `${p.title} screenshot ${i + 1}`}
                        className="aspect-[16/10]"
                        imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.04]"
                      />
                      {s.caption && <p className="px-4 py-3 text-sm text-ink-soft">{s.caption}</p>}
                    </button>
                  </RevealItem>
                ))}
              </RevealGroup>
            </Block>
          )}
        </div>
      </div>

      {/* next project */}
      {next && next.id !== p.id && (
        <Link to={`/projects/${next.slug}`} className={cn('group block overflow-hidden', tintBg[next.tint])}>
          <div className="container-lux flex flex-col gap-6 py-16 sm:flex-row sm:items-center sm:justify-between md:py-24">
            <div>
              <p className="eyebrow">Next project</p>
              <p className="display-lg mt-3 transition-transform duration-700 ease-[var(--ease-lux)] group-hover:translate-x-2">{next.title}</p>
              {next.subtitle && <p className="mt-2 font-display text-xl italic text-accent-ink">{next.subtitle}</p>}
            </div>
            <span className="grid size-16 shrink-0 place-items-center rounded-full bg-ink text-ivory transition-transform duration-700 ease-[var(--ease-lux)] group-hover:translate-x-2 group-hover:-rotate-45">
              <ArrowRight className="size-6" />
            </span>
          </div>
        </Link>
      )}

      <Modal
        open={shot !== null}
        onClose={() => setShot(null)}
        title={shot !== null ? p.screenshots[shot]?.caption || `${p.title} — screenshot ${shot + 1}` : ''}
        size="xl"
        footer={
          p.screenshots.length > 1 && shot !== null ? (
            <div className="flex items-center justify-between">
              <button className="inline-flex items-center gap-2 text-sm" onClick={() => setShot((shot - 1 + p.screenshots.length) % p.screenshots.length)}>
                <ArrowLeft className="size-4" /> Previous
              </button>
              <span className="text-xs text-ink-soft">
                {shot + 1} / {p.screenshots.length}
              </span>
              <button className="inline-flex items-center gap-2 text-sm" onClick={() => setShot((shot + 1) % p.screenshots.length)}>
                Next <ArrowRight className="size-4" />
              </button>
            </div>
          ) : undefined
        }
      >
        {shot !== null && p.screenshots[shot] && <MediaViewer src={p.screenshots[shot].ref} title={p.screenshots[shot].caption || p.title} />}
      </Modal>
    </article>
  );
}

function Block({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-28">
      <Reveal className="mb-6 flex items-center gap-4">
        <h2 className="font-display text-[1.9rem] leading-none">{title}</h2>
        <motion.span
          className="h-px flex-1 origin-left bg-line"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: easeLux }}
          aria-hidden
        />
      </Reveal>
      <Reveal delay={0.08}>{children}</Reveal>
    </section>
  );
}

const jump = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};
