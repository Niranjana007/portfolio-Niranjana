import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, FileText, Film, Image as ImageIcon, LoaderCircle, RefreshCw, Trash2, Upload, UserRound } from 'lucide-react';
import { contentStore, useDraft, usePublished } from '@/data/store';
import type { PortfolioContent } from '@/data/types';
import {
  acceptAttr,
  collectRefs,
  deleteMedia,
  formatBytes,
  kindOfMime,
  listMedia,
  onMediaChange,
  toRef,
  uploadMedia,
  validateFile,
  type MediaKind,
} from '@/services/media';
import type { MediaMeta } from '@/services/storage';
import { MediaImage } from '@/components/ui/MediaImage';
import { MediaViewer } from '@/components/ui/MediaViewer';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { useConfirm } from '../hooks/confirm';
import { useToast } from '../hooks/toast';
import { PageHeader } from '../ui/layout';
import { IconBtn } from '../ui/fields';
import { DropTarget, useUploader } from '../ui/MediaField';

type Filter = 'all' | 'image' | 'pdf' | 'video' | 'unused';
const ALL_KINDS: MediaKind[] = ['image', 'pdf', 'video'];

/** Remove every reference to `ref` from a content object (used when a file is deleted). */
function stripRef(d: PortfolioContent, ref: string) {
  const clear = (v: string) => (v === ref ? '' : v);
  d.profile.profileImage = clear(d.profile.profileImage);
  d.profile.heroImage = clear(d.profile.heroImage);
  d.profile.resume = clear(d.profile.resume);
  d.about.image = clear(d.about.image);
  d.experience.forEach((e) => (e.document = clear(e.document)));
  d.projects.forEach((p) => {
    p.cover = clear(p.cover);
    p.demoVideo = clear(p.demoVideo);
    p.screenshots = p.screenshots.filter((s) => s.ref !== ref);
  });
  d.certificates.forEach((c) => (c.file = clear(c.file)));
}

export default function MediaPage() {
  const draft = useDraft();
  const published = usePublished();
  const confirm = useConfirm();
  const toast = useToast();
  const [items, setItems] = useState<MediaMeta[] | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [preview, setPreview] = useState<{ ref: string; name: string } | null>(null);
  const { upload, busy } = useUploader(ALL_KINDS);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = () => listMedia().then(setItems).catch(() => setItems([]));
    load();
    return onMediaChange(load);
  }, []);

  const usage = useMemo(() => {
    const d = collectRefs(draft);
    const p = collectRefs(published);
    return { draft: d, live: p };
  }, [draft, published]);

  const whereUsed = (ref: string) => [...new Set([...(usage.draft.get(ref) ?? []), ...(usage.live.get(ref) ?? [])])];
  const bundled = [...new Set([...usage.draft.keys(), ...usage.live.keys()])].filter((r) => r.startsWith('/seed/'));

  const list = (items ?? []).filter((m) => {
    if (filter === 'unused') return whereUsed(toRef(m.id)).length === 0;
    if (filter === 'all') return true;
    return kindOfMime(m.type) === filter;
  });
  const unused = (items ?? []).filter((m) => whereUsed(toRef(m.id)).length === 0);

  const onUpload = async (files: File[]) => {
    const refs = await upload(files);
    if (refs.length) toast(`${refs.length} file${refs.length > 1 ? 's' : ''} added to the library.`);
  };

  const replace = async (m: MediaMeta, file: File) => {
    const err = validateFile(file, [kindOfMime(m.type)]);
    if (err) return toast(`${err} A replacement must be the same kind of file.`, 'error');
    const used = whereUsed(toRef(m.id));
    if (
      used.length &&
      !(await confirm({
        title: 'Replace this file everywhere?',
        message: (
          <>
            The new file takes this one’s place in <strong>{used.length}</strong> location(s), <strong>including the live site</strong> — no publish needed:
            <ul className="mt-2 list-disc pl-5 text-sm">{used.map((u) => <li key={u}>{u}</li>)}</ul>
          </>
        ),
        confirmLabel: 'Replace file',
      }))
    )
      return;
    try {
      await uploadMedia(file, { replaceId: m.id });
      toast(`Replaced “${m.name}”.`);
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  const remove = async (m: MediaMeta) => {
    const ref = toRef(m.id);
    const used = whereUsed(ref);
    const ok = await confirm({
      title: `Delete “${m.name}”?`,
      message: used.length ? (
        <>
          This file is still in use. Deleting it removes it from:
          <ul className="mt-2 list-disc pl-5 text-sm">{used.map((u) => <li key={u}>{u}</li>)}</ul>
          <p className="mt-2">It will disappear from the live site immediately. This can’t be undone.</p>
        </>
      ) : (
        'This file isn’t used anywhere. Deleting it frees up browser storage. This can’t be undone.'
      ),
      confirmLabel: 'Delete file',
      danger: true,
    });
    if (!ok) return;
    try {
      if (used.length) {
        await contentStore.saveDraft((d) => stripRef(d, ref));
        // keep the live copy consistent without publishing other draft edits
        if (usage.live.has(ref)) await contentStore.patchPublished((live) => stripRef(live, ref));
      }
      await deleteMedia(m.id);
      toast(`Deleted “${m.name}”.`);
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  const removeUnused = async () => {
    const ok = await confirm({
      title: `Delete ${unused.length} unused file${unused.length > 1 ? 's' : ''}?`,
      message: `Frees ${formatBytes(unused.reduce((s, m) => s + m.size, 0))} of browser storage. These files aren’t used in your draft or live portfolio.`,
      confirmLabel: 'Delete unused',
      danger: true,
    });
    if (!ok) return;
    for (const m of unused) await deleteMedia(m.id);
    toast(`Deleted ${unused.length} unused file${unused.length > 1 ? 's' : ''}.`);
  };

  const setAs = async (ref: string, field: 'profileImage' | 'heroImage') => {
    await contentStore.saveDraft((d) => {
      d.profile[field] = ref;
    });
    toast(field === 'profileImage' ? 'Set as profile photo (draft).' : 'Set as hero image (draft).');
  };

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: items?.length ?? 0 },
    { id: 'image', label: 'Images', count: items?.filter((m) => kindOfMime(m.type) === 'image').length ?? 0 },
    { id: 'pdf', label: 'PDFs', count: items?.filter((m) => kindOfMime(m.type) === 'pdf').length ?? 0 },
    { id: 'video', label: 'Videos', count: items?.filter((m) => kindOfMime(m.type) === 'video').length ?? 0 },
    { id: 'unused', label: 'Unused', count: unused.length },
  ];

  return (
    <div>
      <PageHeader
        title="Images & Media"
        description="Every file you’ve uploaded. Images are checked for format and size, and very large photos are resized automatically."
        actions={
          unused.length > 0 && (
            <Button variant="danger" size="sm" icon={<Trash2 className="size-3.5" />} onClick={removeUnused}>
              Delete unused ({unused.length})
            </Button>
          )
        }
      />

      <DropTarget onFiles={onUpload} disabled={busy}>
        {(over) => (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={cn(
              'flex w-full flex-col items-center justify-center gap-2 rounded-[1.5rem] border-2 border-dashed px-4 py-10 text-center transition-colors',
              over ? 'border-accent bg-lavender/60' : 'border-line bg-white hover:bg-lavender/30',
            )}
          >
            {busy ? <LoaderCircle className="size-7 animate-spin text-accent-ink" /> : <Upload className="size-7 text-accent-ink" />}
            <span className="font-display text-2xl">{busy ? 'Uploading…' : 'Drop files to upload'}</span>
            <span className="text-xs text-ink-soft">or tap to browse · Images (max 10 MB) · PDFs (max 20 MB) · Videos (max 200 MB)</span>
          </button>
        )}
      </DropTarget>
      <input
        ref={input}
        type="file"
        aria-label="Upload files to the media library"
        multiple
        accept={acceptAttr(ALL_KINDS)}
        className="sr-only"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          void onUpload(files);
        }}
      />

      <div role="group" aria-label="Filter media" className="-mx-1 mb-5 mt-8 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {filters.map((f) => (
          <button
            key={f.id}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn('shrink-0 rounded-full border px-4 py-2 text-sm transition-colors', filter === f.id ? 'border-ink bg-ink text-ivory' : 'border-line bg-white text-ink-soft hover:text-ink')}
          >
            {f.label} <span className="opacity-60">{f.count}</span>
          </button>
        ))}
      </div>

      {items === null ? (
        <div className="h-40 animate-pulse rounded-[1.5rem] bg-white" />
      ) : list.length === 0 ? (
        <p className="rounded-[1.5rem] bg-white p-10 text-center text-sm text-ink-soft">
          {filter === 'unused' ? 'No unused files — everything is in use.' : 'No uploaded files here yet. Files bundled with the site are listed below.'}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => (
            <MediaTile
              key={m.id}
              meta={m}
              used={whereUsed(toRef(m.id))}
              onPreview={() => setPreview({ ref: toRef(m.id), name: m.name })}
              onReplace={(f) => replace(m, f)}
              onDelete={() => remove(m)}
              onSetProfile={() => setAs(toRef(m.id), 'profileImage')}
              onSetHero={() => setAs(toRef(m.id), 'heroImage')}
            />
          ))}
        </ul>
      )}

      {bundled.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl">Included with the site</h2>
          <p className="mt-1 text-sm text-ink-soft">Starting files bundled in /public/seed. They can’t be deleted here — replace them by choosing a new file in the editor where they’re used.</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {bundled.map((r) => (
              <li key={r} className="overflow-hidden rounded-2xl border border-line bg-white">
                <button onClick={() => setPreview({ ref: r, name: r.split('/').pop() ?? r })} className="block w-full text-left">
                  <MediaImage src={r} alt="" className="aspect-[4/3] bg-cream" imgClassName="object-top" />
                  <span className="block truncate px-3 pt-2 text-xs font-medium">{decodeURIComponent(r.split('/').pop() ?? r)}</span>
                  <span className="block truncate px-3 pb-2 text-[0.68rem] text-ink-soft">{whereUsed(r).join(' · ')}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.name ?? ''} size="lg">
        {preview && <MediaViewer src={preview.ref} title={preview.name} />}
      </Modal>
    </div>
  );
}

function MediaTile({
  meta: m,
  used,
  onPreview,
  onReplace,
  onDelete,
  onSetProfile,
  onSetHero,
}: {
  meta: MediaMeta;
  used: string[];
  onPreview: () => void;
  onReplace: (f: File) => void;
  onDelete: () => void;
  onSetProfile: () => void;
  onSetHero: () => void;
}) {
  const kind = kindOfMime(m.type);
  const input = useRef<HTMLInputElement>(null);
  const KindIcon = kind === 'pdf' ? FileText : kind === 'video' ? Film : ImageIcon;
  return (
    <li className="flex flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-[var(--shadow-soft)]">
      <button onClick={onPreview} className="relative block" aria-label={`Preview ${m.name}`}>
        <MediaImage src={toRef(m.id)} alt="" className="aspect-[4/3] bg-cream" imgClassName={kind === 'image' ? '' : 'object-top'} />
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-wider">
          <KindIcon className="size-3" /> {kind}
        </span>
        <span
          className={cn(
            'absolute right-2 top-2 rounded-full px-2 py-0.5 text-[0.65rem] font-medium',
            used.length ? 'bg-mint text-[#3f6a3c]' : 'bg-butter text-brown',
          )}
        >
          {used.length ? `In use (${used.length})` : 'Unused'}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-3">
        <p className="truncate text-sm font-medium" title={m.name}>
          {m.name}
        </p>
        <p className="text-[0.7rem] text-ink-soft">
          {formatBytes(m.size)}
          {m.width ? ` · ${m.width}×${m.height}` : ''} · {new Date(m.updatedAt).toLocaleDateString()}
        </p>
        {used.length > 0 && <p className="mt-1 line-clamp-2 text-[0.7rem] text-ink-soft">{used.join(' · ')}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-0.5 pt-2">
          <IconBtn label={`Preview ${m.name}`} onClick={onPreview}>
            <Eye className="size-4" />
          </IconBtn>
          <IconBtn label={`Replace ${m.name}`} onClick={() => input.current?.click()}>
            <RefreshCw className="size-4" />
          </IconBtn>
          {kind === 'image' && (
            <>
              <IconBtn label="Use as profile photo" onClick={onSetProfile}>
                <UserRound className="size-4" />
              </IconBtn>
              <button onClick={onSetHero} className="h-10 rounded-full px-2.5 text-[0.7rem] text-ink-soft hover:bg-lavender hover:text-ink">
                Use in hero
              </button>
            </>
          )}
          <IconBtn label={`Delete ${m.name}`} tone="danger" onClick={onDelete} className="ml-auto">
            <Trash2 className="size-4" />
          </IconBtn>
        </div>
        <input
          ref={input}
          type="file"
          aria-label={`Replacement file for ${m.name}`}
          className="sr-only"
          accept={acceptAttr([kind])}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) onReplace(f);
          }}
        />
      </div>
    </li>
  );
}
