import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, ExternalLink, ImagePlus, LoaderCircle, Trash2, X } from 'lucide-react';
import { useDraft } from '@/data/store';
import type { Project, Screenshot } from '@/data/types';
import { slugify, uid, uniqueSlug } from '@/data/ids';
import { tintAt } from '@/theme/tokens';
import { acceptAttr } from '@/services/media';
import { MediaImage } from '@/components/ui/MediaImage';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { useDirty } from '../hooks/unsaved';
import { useToast } from '../hooks/toast';
import { arr, MoveButtons, PageHeader, Panel, SaveBar } from '../ui/layout';
import { Field, IconBtn, ListInput, TagInput, TextArea, TextInput, Toggle, urlError } from '../ui/fields';
import { DropTarget, MediaField, useUploader } from '../ui/MediaField';
import { openPreview, TintPicker } from '../ui/pickers';
import { useCollection } from '../ui/collection';

const blank = (n: number): Project => ({
  id: uid('prj'),
  slug: '',
  title: '',
  subtitle: '',
  category: '',
  year: String(new Date().getFullYear()),
  context: '',
  summary: '',
  overview: '',
  problem: '',
  objectives: [],
  methodology: [],
  implementation: '',
  results: [],
  tech: [],
  cover: '',
  screenshots: [],
  demoVideo: '',
  githubUrl: '',
  liveUrl: '',
  featured: false,
  tint: tintAt(n),
});

const clean = (p: Project): Project => ({
  ...p,
  title: p.title.trim(),
  slug: slugify(p.slug || p.title),
  objectives: p.objectives.filter((x) => x.trim()),
  methodology: p.methodology.filter((x) => x.trim()),
  results: p.results.filter((x) => x.trim()),
  githubUrl: p.githubUrl.trim(),
  liveUrl: p.liveUrl.trim(),
});

export default function ProjectEdit() {
  const { id = 'new' } = useParams();
  const draft = useDraft();
  const navigate = useNavigate();
  const toast = useToast();
  const col = useCollection('projects', 'project');
  const existing = draft.projects.find((p) => p.id === id);
  const isNew = id === 'new';

  const initial = useMemo(() => existing ?? blank(draft.projects.length), [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [value, setValue] = useState<Project>(() => structuredClone(initial));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  // switching between projects → load the new one
  useEffect(() => {
    setValue(structuredClone(initial));
    setSlugTouched(!isNew);
    setShowErrors(false);
  }, [initial, isNew]);

  const baseline = existing ?? initial;
  const dirty = JSON.stringify(value) !== JSON.stringify(baseline);
  useDirty(dirty);

  const set = (patch: Partial<Project>) =>
    setValue((v) => {
      const next = { ...v, ...patch };
      if ('title' in patch && !slugTouched) next.slug = slugify(patch.title ?? '');
      return next;
    });

  const otherSlugs = draft.projects.filter((p) => p.id !== value.id).map((p) => p.slug);
  const errors = {
    title: !value.title.trim() ? 'A project title is required.' : undefined,
    slug: otherSlugs.includes(slugify(value.slug || value.title)) ? 'Another project already uses this link.' : undefined,
    githubUrl: urlError(value.githubUrl),
    liveUrl: urlError(value.liveUrl),
  };
  const invalid = Object.values(errors).some(Boolean);
  const allTech = [...new Set(draft.projects.flatMap((p) => p.tech))];
  const categories = [...new Set([...draft.settings.projectCategories, ...draft.projects.map((p) => p.category)].filter(Boolean))];

  if (!isNew && !existing)
    return (
      <div className="rounded-2xl bg-white p-10 text-center">
        <p className="font-display text-2xl">This project no longer exists.</p>
        <Link to="/admin/projects" className="mt-4 inline-block text-sm text-accent-ink underline">
          Back to projects
        </Link>
      </div>
    );

  const save = async (): Promise<Project | null> => {
    setShowErrors(true);
    if (invalid) {
      toast('Please fix the highlighted fields first.', 'error');
      return null;
    }
    setSaving(true);
    try {
      const cleaned = clean(value);
      await col.save(cleaned, isNew ? 'Project created and saved to draft.' : 'Project saved to draft.');
      setValue(cleaned);
      if (isNew) navigate(`/admin/projects/${cleaned.id}`, { replace: true, state: { skipGuard: true } });
      return cleaned;
    } catch {
      return null;
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (isNew) return navigate('/admin/projects');
    if (await col.remove(existing!, existing!.title)) navigate('/admin/projects', { state: { skipGuard: true } });
  };

  return (
    <div>
      <Link to="/admin/projects" className="mb-5 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" /> All projects
      </Link>
      <PageHeader
        title={isNew ? 'New project' : value.title || 'Untitled project'}
        description={isNew ? 'Fill in the details below — only the title is required to save.' : `Shown at /projects/${baseline.slug}`}
        actions={
          !isNew && (
            <>
              <Button
                variant="secondary"
                size="sm"
                icon={<Copy className="size-3.5" />}
                onClick={async () => {
                  const copy = { ...structuredClone(existing!), id: uid('prj'), title: `${existing!.title} (copy)`, slug: uniqueSlug(`${existing!.slug}-copy`, draft.projects.map((p) => p.slug)), featured: false };
                  await col.save(copy);
                  navigate(`/admin/projects/${copy.id}`);
                }}
              >
                Duplicate
              </Button>
              <Button variant="danger" size="sm" icon={<Trash2 className="size-3.5" />} onClick={remove}>
                Delete
              </Button>
            </>
          )
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Basics">
            <TextInput label="Project title" value={value.title} onChange={(x) => set({ title: x })} error={showErrors ? errors.title : undefined} />
            <TextInput label="Subtitle" value={value.subtitle} onChange={(x) => set({ subtitle: x })} optional />
            <TextInput
              label="Page link"
              value={value.slug}
              onChange={(x) => {
                setSlugTouched(true);
                set({ slug: x });
              }}
              onBlur={() => set({ slug: slugify(value.slug || value.title) })}
              error={errors.slug}
              hint={`Your project page: /projects/${slugify(value.slug || value.title) || '…'}`}
            />
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Category">
                <input className="field h-11" list="project-categories" value={value.category} onChange={(e) => set({ category: e.target.value })} aria-label="Category" />
                <datalist id="project-categories">
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>
              <TextInput label="Year" value={value.year} onChange={(x) => set({ year: x })} inputMode="numeric" maxLength={4} />
              <TextInput label="Context" value={value.context} onChange={(x) => set({ context: x })} optional placeholder="VIT University" />
            </div>
            <TextArea label="Short description" value={value.summary} onChange={(x) => set({ summary: x })} rows={3} hint="Shown on the project card (2–3 lines)." />
          </Panel>

          <Panel title="Project story" description="Sections on the detail page — empty sections are hidden automatically.">
            <TextArea label="Overview" value={value.overview} onChange={(x) => set({ overview: x })} rows={4} />
            <TextArea label="Problem statement" value={value.problem} onChange={(x) => set({ problem: x })} rows={3} />
            <ListInput label="Objectives" items={value.objectives} onChange={(x) => set({ objectives: x })} addLabel="Add objective" />
            <ListInput label="Methodology" items={value.methodology} onChange={(x) => set({ methodology: x })} addLabel="Add step" multiline />
            <TextArea label="Implementation details" value={value.implementation} onChange={(x) => set({ implementation: x })} rows={4} />
            <ListInput label="Results & outcomes" items={value.results} onChange={(x) => set({ results: x })} addLabel="Add result" />
          </Panel>

          <Panel title="Screenshots">
            <ScreenshotsField value={value.screenshots} onChange={(s) => set({ screenshots: s })} />
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Display">
            <Toggle label="Featured project" checked={value.featured} onChange={(x) => set({ featured: x })} hint="Adds a Featured badge; a featured first project can be shown full-width." />
            <TintPicker value={value.tint} onChange={(t) => set({ tint: t })} />
            <MediaField label="Cover image" value={value.cover} onChange={(r) => set({ cover: r })} hint="Landscape 16:10 works best." />
          </Panel>
          <Panel title="Technologies & links">
            <TagInput label="Technology tags" tags={value.tech} onChange={(x) => set({ tech: x })} suggestions={allTech} />
            <TextInput label="GitHub URL" value={value.githubUrl} onChange={(x) => set({ githubUrl: x })} error={errors.githubUrl} placeholder="https://github.com/…" optional inputMode="url" />
            <TextInput label="Live demo URL" value={value.liveUrl} onChange={(x) => set({ liveUrl: x })} error={errors.liveUrl} placeholder="https://…" optional inputMode="url" />
          </Panel>
          <Panel title="Demo video">
            <MediaField label="Video" value={value.demoVideo} onChange={(r) => set({ demoVideo: r })} kinds={['video']} aspect="aspect-video" hint="MP4 or WEBM, played on the project page." />
          </Panel>
          {!isNew && (
            <a href={`/projects/${baseline.slug}?preview=draft`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-accent-ink">
              Open saved version <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      <SaveBar
        dirty={dirty || isNew}
        saving={saving}
        onSave={() => void save()}
        onCancel={() => (isNew ? navigate('/admin/projects', { state: { skipGuard: true } }) : setValue(structuredClone(baseline)))}
        onPreview={() =>
          openPreview(async () => {
            const r = await save();
            if (!r) throw new Error('invalid');
          }, `/projects/${slugify(value.slug || value.title)}`).catch(() => undefined)
        }
      />
    </div>
  );
}

function ScreenshotsField({ value, onChange }: { value: Screenshot[]; onChange: (s: Screenshot[]) => void }) {
  const { upload, busy } = useUploader(['image']);
  const input = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  const add = async (files: File[]) => {
    const refs = await upload(files);
    if (refs.length) onChange([...valueRef.current, ...refs.map((ref) => ({ id: uid('shot'), ref, caption: '' }))]);
  };

  return (
    <div>
      <DropTarget onFiles={add} disabled={busy}>
        {(over) => (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={cn(
              'flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors',
              over ? 'border-accent bg-lavender/60' : 'border-line bg-ivory hover:bg-lavender/30',
            )}
          >
            {busy ? <LoaderCircle className="size-6 animate-spin text-accent-ink" /> : <ImagePlus className="size-6 text-accent-ink" />}
            <span className="text-sm font-medium">{busy ? 'Saving images…' : 'Drop screenshots here or tap to choose'}</span>
            <span className="text-xs text-ink-soft">You can select several images at once · JPG, PNG, WEBP, GIF (max 10 MB each)</span>
          </button>
        )}
      </DropTarget>
      <input
        ref={input}
        type="file"
        aria-label="Upload screenshots"
        multiple
        accept={acceptAttr(['image'])}
        className="sr-only"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          void add(files);
        }}
      />
      {value.length > 0 && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {value.map((s, i) => (
            <li key={s.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <MediaImage src={s.ref} alt={s.caption || `Screenshot ${i + 1}`} className="aspect-[16/10]" />
              <div className="space-y-2 p-2.5">
                <input
                  className="field h-10 text-sm"
                  placeholder="Caption (optional)"
                  aria-label={`Caption for screenshot ${i + 1}`}
                  value={s.caption}
                  onChange={(e) => onChange(value.map((x) => (x.id === s.id ? { ...x, caption: e.target.value } : x)))}
                />
                <div className="flex justify-end">
                  <MoveButtons index={i} count={value.length} label={`screenshot ${i + 1}`} onMove={(f, t) => onChange(arr.move(value, f, t))} />
                  <IconBtn label={`Remove screenshot ${i + 1}`} tone="danger" onClick={() => onChange(arr.remove(value, s.id))}>
                    <X className="size-4" />
                  </IconBtn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
