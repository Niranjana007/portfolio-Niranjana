import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { FileText, Film, ImagePlus, LoaderCircle, Library, Trash2, Upload } from 'lucide-react';
import type { MediaRef } from '@/data/types';
import { seedContent } from '@/data/seed';
import {
  acceptAttr,
  formatBytes,
  kindOfMime,
  kindOfPath,
  listMedia,
  MEDIA_RULES,
  onMediaChange,
  toRef,
  uploadMedia,
  useMedia,
  validateFile,
  type MediaKind,
} from '@/services/media';
import type { MediaMeta } from '@/services/storage';
import { MediaImage } from '@/components/ui/MediaImage';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useToast } from '../hooks/toast';
import { cn } from '@/lib/cn';

const kindLabel = (kinds: MediaKind[]) =>
  kinds
    .filter((k) => k !== 'other')
    .map((k) => `${MEDIA_RULES[k as 'image'].ext} (max ${MEDIA_RULES[k as 'image'].maxMB} MB)`)
    .join(' · ');

/** Validates + uploads files, reporting problems as toasts. Returns refs of successful uploads. */
export function useUploader(kinds: MediaKind[]) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const upload = async (files: File[]): Promise<MediaRef[]> => {
    const refs: MediaRef[] = [];
    setBusy(true);
    try {
      for (const f of files) {
        const err = validateFile(f, kinds);
        if (err) {
          toast(err, 'error');
          continue;
        }
        try {
          refs.push(await uploadMedia(f));
        } catch (e) {
          toast(`Couldn’t save “${f.name}”: ${(e as Error).message}`, 'error');
        }
      }
    } finally {
      setBusy(false);
    }
    return refs;
  };
  return { upload, busy };
}

/** Drag-and-drop target wrapper. */
export function DropTarget({
  onFiles,
  children,
  className,
  disabled,
}: {
  onFiles: (files: File[]) => void;
  children: (over: boolean) => ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  return (
    <div
      className={className}
      onDragEnter={(e) => {
        if (disabled || !e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        depth.current++;
        setOver(true);
      }}
      onDragOver={(e) => {
        if (disabled || !e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (!depth.current) setOver(false);
      }}
      onDrop={(e) => {
        if (disabled) return;
        e.preventDefault();
        depth.current = 0;
        setOver(false);
        const files = [...e.dataTransfer.files];
        if (files.length) onFiles(files);
      }}
    >
      {children(over)}
    </div>
  );
}

export function MediaField({
  label,
  value,
  onChange,
  kinds = ['image'],
  hint,
  aspect = 'aspect-[16/10]',
  fit = 'cover',
}: {
  label: string;
  value: MediaRef;
  onChange: (ref: MediaRef) => void;
  kinds?: MediaKind[];
  hint?: ReactNode;
  aspect?: string;
  fit?: 'cover' | 'contain';
}) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const { upload, busy } = useUploader(kinds);
  const [picker, setPicker] = useState(false);
  const m = useMedia(value);

  const handle = async (files: File[]) => {
    const [ref] = await upload(files.slice(0, 1));
    if (ref) onChange(ref);
  };

  return (
    <div>
      <p className="mb-1.5 text-[0.8rem] font-medium text-ink">{label}</p>
      <DropTarget onFiles={handle} disabled={busy}>
        {(over) => (
          <div
            className={cn(
              'overflow-hidden rounded-2xl border bg-white transition-colors',
              over ? 'border-accent bg-lavender/50 ring-4 ring-lavender' : 'border-line',
            )}
          >
            <div className={cn('relative bg-[repeating-conic-gradient(#f7f3ec_0%_25%,#fff_0%_50%)] bg-[length:18px_18px]', aspect)}>
              {value ? (
                m.kind === 'video' ? (
                  <video src={m.url} poster={m.thumbUrl || undefined} controls playsInline preload="metadata" className="size-full bg-ink/5 object-contain" />
                ) : (
                  <MediaImage src={value} alt={`${label} preview`} className="size-full" imgClassName={fit === 'contain' ? '!object-contain' : ''} />
                )
              ) : (
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-ink-soft hover:text-ink"
                >
                  <span className="grid size-12 place-items-center rounded-full bg-lavender">
                    {kinds.includes('video') ? <Film className="size-5" /> : kinds.includes('pdf') && !kinds.includes('image') ? <FileText className="size-5" /> : <ImagePlus className="size-5" />}
                  </span>
                  <span className="text-sm font-medium">Drop a file here or tap to upload</span>
                  <span className="text-xs">{kindLabel(kinds)}</span>
                </button>
              )}
              {busy && (
                <div className="absolute inset-0 grid place-items-center bg-white/75 backdrop-blur-sm">
                  <span className="inline-flex items-center gap-2 text-sm">
                    <LoaderCircle className="size-4 animate-spin" /> Saving file…
                  </span>
                </div>
              )}
              {over && <div className="pointer-events-none absolute inset-0 grid place-items-center bg-lavender/60 text-sm font-medium">Drop to upload</div>}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-line p-2.5">
              <input
                id={inputId}
                ref={input}
                type="file"
                aria-label={`Upload ${label}`}
                className="sr-only"
                accept={acceptAttr(kinds)}
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = '';
                  void handle(files);
                }}
              />
              <Button size="sm" variant="soft" icon={<Upload className="size-3.5" />} onClick={() => input.current?.click()} disabled={busy}>
                {value ? 'Replace' : 'Upload'}
              </Button>
              <Button size="sm" variant="ghost" icon={<Library className="size-3.5" />} onClick={() => setPicker(true)} disabled={busy}>
                Library
              </Button>
              {value && (
                <Button size="sm" variant="ghost" icon={<Trash2 className="size-3.5" />} onClick={() => onChange('')} className="ml-auto" disabled={busy}>
                  Remove
                </Button>
              )}
              {value && m.name && <span className="w-full truncate px-1 text-[0.7rem] text-ink-soft">{m.name}</span>}
            </div>
          </div>
        )}
      </DropTarget>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{hint}</p>}
      <MediaPicker open={picker} onClose={() => setPicker(false)} kinds={kinds} onPick={(ref) => (onChange(ref), setPicker(false))} />
    </div>
  );
}

/** Bundled files that ship with the site, so they can be re-selected after being replaced. */
export const bundledFiles: string[] = [
  ...new Set(
    JSON.stringify(seedContent)
      .match(/"\/seed\/[^"]+"/g)
      ?.map((s) => s.slice(1, -1)) ?? [],
  ),
];

export function MediaPicker({
  open,
  onClose,
  onPick,
  kinds,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (ref: MediaRef) => void;
  kinds: MediaKind[];
}) {
  const [items, setItems] = useState<MediaMeta[]>([]);
  useEffect(() => {
    if (!open) return;
    const load = () => listMedia().then(setItems).catch(() => setItems([]));
    load();
    return onMediaChange(load);
  }, [open]);

  const uploaded = items.filter((m) => kinds.includes(kindOfMime(m.type)));
  const bundled = bundledFiles.filter((p) => kinds.includes(kindOfPath(p)));

  return (
    <Modal open={open} onClose={onClose} title="Choose from library" size="lg">
      {uploaded.length === 0 && bundled.length === 0 && (
        <p className="rounded-2xl bg-cream p-6 text-center text-sm text-ink-soft">No matching files yet — upload one instead.</p>
      )}
      {uploaded.length > 0 && (
        <>
          <p className="eyebrow mb-3">Uploaded</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {uploaded.map((m) => (
              <li key={m.id}>
                <PickTile refValue={toRef(m.id)} name={m.name} meta={formatBytes(m.size)} onPick={onPick} />
              </li>
            ))}
          </ul>
        </>
      )}
      {bundled.length > 0 && (
        <>
          <p className="eyebrow mb-3 mt-6">Included with the site</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {bundled.map((p) => (
              <li key={p}>
                <PickTile refValue={p} name={decodeURIComponent(p.split('/').pop() ?? p)} meta="Bundled" onPick={onPick} />
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}

function PickTile({ refValue, name, meta, onPick }: { refValue: string; name: string; meta: string; onPick: (r: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(refValue)}
      className="group block w-full overflow-hidden rounded-xl border border-line bg-white text-left transition-shadow hover:shadow-[var(--shadow-lift)]"
    >
      <MediaImage src={refValue} alt="" className="aspect-[4/3] bg-cream" imgClassName="object-top" />
      <span className="block truncate px-3 pt-2 text-xs font-medium">{name}</span>
      <span className="block px-3 pb-2 text-[0.68rem] text-ink-soft">{meta}</span>
    </button>
  );
}
