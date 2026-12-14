import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Briefcase, Check, Circle, FolderKanban, HardDrive, Info, Plus, Sparkles, Upload } from 'lucide-react';
import { useDraft, useHasUnpublished, usePublished } from '@/data/store';
import { formatBytes, listMedia } from '@/services/media';
import { completion } from '../completion';
import { PageHeader, Panel } from '../ui/layout';
import { easeLux } from '@/theme/motion';
import { cn } from '@/lib/cn';

export default function Dashboard() {
  const draft = useDraft();
  const published = usePublished();
  const hasUnpublished = useHasUnpublished();
  const { percent, items } = completion(draft);
  const [storage, setStorage] = useState<{ files: number; bytes: number; quota?: number; usage?: number } | null>(null);

  useEffect(() => {
    void (async () => {
      const media = await listMedia().catch(() => []);
      const est = await navigator.storage?.estimate?.().catch(() => undefined);
      setStorage({ files: media.length, bytes: media.reduce((s, m) => s + m.size, 0), quota: est?.quota, usage: est?.usage });
    })();
  }, []);

  const stats = [
    { label: 'Projects', value: draft.projects.length, sub: `${draft.projects.filter((p) => p.featured).length} featured`, icon: FolderKanban, to: '/admin/projects', tint: 'bg-lavender' },
    { label: 'Certificates', value: draft.certificates.length, sub: `${draft.certificates.filter((c) => !c.file).length} without image`, icon: Award, to: '/admin/certificates', tint: 'bg-butter' },
    { label: 'Skills', value: draft.skills.reduce((n, c) => n + c.skills.length, 0), sub: `${draft.skills.length} categories`, icon: Sparkles, to: '/admin/skills', tint: 'bg-mint' },
    { label: 'Experience', value: draft.experience.length, sub: `${draft.education.length} education`, icon: Briefcase, to: '/admin/experience', tint: 'bg-pink' },
  ];

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const r = 52;
  const circ = 2 * Math.PI * r;

  return (
    <div>
      <PageHeader
        title={`${greet}, ${draft.profile.shortName}.`}
        description="Manage everything on your portfolio from here. Changes are saved as a draft until you publish them."
        actions={
          <>
            <Link to="/admin/projects/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-ivory">
              <Plus className="size-4" /> New project
            </Link>
            <Link to="/admin/certificates?new=1" className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium">
              <Upload className="size-4" /> Add certificate
            </Link>
          </>
        }
      />

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.li key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: easeLux, delay: i * 0.06 }}>
            <Link to={s.to} className="group block h-full rounded-[1.5rem] border border-line bg-white p-5 shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-500 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
              <span className={cn('grid size-10 place-items-center rounded-2xl', s.tint)}>
                <s.icon className="size-4.5 text-ink/70" strokeWidth={1.7} />
              </span>
              <p className="mt-5 font-display text-5xl leading-none">{s.value}</p>
              <p className="mt-2 text-sm font-medium">{s.label}</p>
              <p className="text-xs text-ink-soft">{s.sub}</p>
            </Link>
          </motion.li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Panel title="Portfolio completion" description="A checklist of what makes the portfolio feel finished.">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <div className="relative size-36 shrink-0">
              <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
                <circle cx="60" cy="60" r={r} fill="none" stroke="var(--lavender)" strokeWidth="10" />
                <motion.circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  initial={{ strokeDashoffset: circ }}
                  animate={{ strokeDashoffset: circ * (1 - percent / 100) }}
                  transition={{ duration: 1.4, ease: easeLux }}
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="font-display text-4xl leading-none">{percent}%</p>
                  <p className="mt-1 text-[0.68rem] uppercase tracking-[0.18em] text-ink-soft">complete</p>
                </div>
              </div>
            </div>
            <ul className="grid w-full gap-1.5 sm:grid-cols-1">
              {items
                .slice()
                .sort((a, b) => Number(a.done) - Number(b.done))
                .slice(0, 8)
                .map((it) => (
                  <li key={it.label}>
                    <Link to={it.to} className="group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm hover:bg-ivory">
                      {it.done ? (
                        <span className="grid size-5 place-items-center rounded-full bg-mint">
                          <Check className="size-3 text-[#4f7a4c]" />
                        </span>
                      ) : (
                        <Circle className="size-5 text-line" />
                      )}
                      <span className={cn('flex-1', it.done && 'text-ink-soft line-through decoration-line')}>{it.label}</span>
                      {!it.done && <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Publishing status">
            <p className="text-sm">
              {hasUnpublished ? (
                <>
                  You have <strong className="font-medium">saved changes that aren’t published yet</strong>. Use <em>Preview</em> to check them, then <em>Publish</em> in the top bar.
                </>
              ) : (
                'Everything you’ve saved is published.'
              )}
            </p>
            <p className="text-xs text-ink-soft">Last published: {new Date(published.updatedAt).toLocaleString()}</p>
          </Panel>

          <Panel title="Storage">
            <div className="flex items-start gap-3 text-sm">
              <HardDrive className="mt-0.5 size-4 text-accent-ink" />
              <div>
                <p>
                  {storage ? (
                    <>
                      {storage.files} uploaded file{storage.files === 1 ? '' : 's'} · {formatBytes(storage.bytes)}
                    </>
                  ) : (
                    'Calculating…'
                  )}
                </p>
                {storage?.quota && (
                  <p className="text-xs text-ink-soft">
                    Browser storage used: {formatBytes(storage.usage ?? 0)} of about {formatBytes(storage.quota)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl bg-blue p-4 text-xs leading-relaxed text-ink-soft">
              <Info className="mt-0.5 size-4 shrink-0 text-accent-ink" />
              <p>
                Content and uploads are stored <strong className="font-medium text-ink">in this browser only</strong>. Visitors on other devices won’t see changes made here until a backend is connected. Export a backup from{' '}
                <Link to="/admin/settings" className="underline">
                  Website Settings
                </Link>{' '}
                regularly.
              </p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
