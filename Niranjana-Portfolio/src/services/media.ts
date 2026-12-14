/**
 * Media service: validation, upload, replacement, deletion, URL resolution and previews.
 * Components never touch IndexedDB directly — they use uploadMedia() and useMedia().
 */
import { useEffect, useState } from 'react';
import type { MediaRef, PortfolioContent } from '@/data/types';
import { uid } from '@/data/ids';
import { seedPreviews } from '@/data/seedPreviews';
import { mediaRepo, type MediaMeta, type MediaRecord } from './storage';
import { canvasToBlob, pdfThumbnail } from './pdf';

export type MediaKind = 'image' | 'pdf' | 'video' | 'other';

export const MEDIA_RULES: Record<Exclude<MediaKind, 'other'>, { types: string[]; ext: string; maxMB: number }> = {
  image: { types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'], ext: 'JPG, PNG, WEBP, GIF, SVG', maxMB: 10 },
  pdf: { types: ['application/pdf'], ext: 'PDF', maxMB: 20 },
  video: { types: ['video/mp4', 'video/webm', 'video/quicktime'], ext: 'MP4, WEBM, MOV', maxMB: 200 },
};

export const acceptAttr = (kinds: MediaKind[]) =>
  kinds.flatMap((k) => (k === 'other' ? [] : MEDIA_RULES[k].types)).join(',');

export function kindOfMime(mime: string): MediaKind {
  if (mime.startsWith('image/')) return 'image';
  if (mime === 'application/pdf') return 'pdf';
  if (mime.startsWith('video/')) return 'video';
  return 'other';
}

export function kindOfPath(path: string): MediaKind {
  const ext = path.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'avif'].includes(ext)) return 'image';
  if (ext === 'pdf') return 'pdf';
  if (['mp4', 'webm', 'mov'].includes(ext)) return 'video';
  return 'image';
}

export const isUploaded = (ref: MediaRef) => ref.startsWith('media:');
export const mediaId = (ref: MediaRef) => (isUploaded(ref) ? ref.slice(6) : '');
export const toRef = (id: string): MediaRef => `media:${id}`;

/** Returns an error message, or null when the file is acceptable. */
export function validateFile(file: File, allowed: MediaKind[]): string | null {
  const kind = kindOfMime(file.type);
  if (kind === 'other' || !allowed.includes(kind)) {
    const list = allowed.filter((k) => k !== 'other').map((k) => MEDIA_RULES[k as 'image'].ext).join(', ');
    return `“${file.name}” isn’t a supported format. Please use ${list}.`;
  }
  const rule = MEDIA_RULES[kind];
  if (!rule.types.includes(file.type)) return `“${file.name}” isn’t a supported format. Please use ${rule.ext}.`;
  if (file.size > rule.maxMB * 1024 * 1024)
    return `“${file.name}” is ${(file.size / 1048576).toFixed(1)} MB — the limit for ${kind}s is ${rule.maxMB} MB.`;
  return null;
}

// ─── change notifications (so every useMedia() refreshes after replace/delete) ───
const listeners = new Set<() => void>();
let generation = 0;
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('nt-portfolio-media') : null;

function localNotify() {
  generation++;
  listeners.forEach((l) => l());
}
/** Refresh this tab and tell other open tabs (e.g. a preview window) to drop the stale file. */
function notify(id?: string) {
  localNotify();
  channel?.postMessage({ id: id ?? null });
}
channel?.addEventListener('message', (e: MessageEvent<{ id: string | null }>) => {
  if (e.data?.id) dropCached(e.data.id);
  else clearMediaCache();
  localNotify();
});

/** Forget every resolved URL (used after import / reset). */
export function clearMediaCache() {
  for (const id of [...objectUrls.keys()]) dropCached(id);
  cache.clear();
}
export const announceMediaReset = () => notify();
export function onMediaChange(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

// ─── image helpers ───
async function loadImage(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    // revoke after decode; the element keeps its bitmap
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

const MAX_IMAGE_EDGE = 2400;

/** Downscale very large photos and re-encode as WEBP. Small images, GIFs and SVGs are kept as-is. */
async function optimiseImage(file: File): Promise<{ blob: Blob; width?: number; height?: number; type: string }> {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return { blob: file, type: file.type };
  const img = await loadImage(file);
  const { naturalWidth: w, naturalHeight: h } = img;
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(w, h));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) return { blob: file, width: w, height: h, type: file.type };
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await canvasToBlob(canvas, 'image/webp', 0.88);
  // keep the original if re-encoding didn't help
  return blob.size < file.size
    ? { blob, width: canvas.width, height: canvas.height, type: 'image/webp' }
    : { blob: file, width: w, height: h, type: file.type };
}

/** Grab a frame ~1s in as a poster image. */
export async function videoPoster(src: Blob | string): Promise<Blob | undefined> {
  const url = typeof src === 'string' ? src : URL.createObjectURL(src);
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = url;
    await new Promise<void>((res, rej) => {
      video.onloadeddata = () => res();
      video.onerror = () => rej(new Error('video load failed'));
    });
    video.currentTime = Math.min(1, (video.duration || 2) / 2);
    await new Promise<void>((res) => (video.onseeked = () => res()));
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height);
    return await canvasToBlob(canvas, 'image/webp', 0.82);
  } catch {
    return undefined;
  } finally {
    if (typeof src !== 'string') URL.revokeObjectURL(url);
  }
}

// ─── upload / replace / delete ───
export async function uploadMedia(file: File, opts: { replaceId?: string } = {}): Promise<MediaRef> {
  const kind = kindOfMime(file.type);
  const now = new Date().toISOString();
  let blob: Blob = file;
  let type = file.type;
  let width: number | undefined;
  let height: number | undefined;
  let thumb: Blob | undefined;

  if (kind === 'image') ({ blob, width, height, type } = await optimiseImage(file));
  if (kind === 'pdf') thumb = await pdfThumbnail(file).catch(() => undefined);
  if (kind === 'video') thumb = await videoPoster(file);

  const existing = opts.replaceId ? await mediaRepo.get(opts.replaceId) : undefined;
  const id = existing?.id ?? uid('m');
  const record: MediaRecord = {
    id,
    name: file.name,
    type,
    size: blob.size,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    width,
    height,
    hasThumb: !!thumb,
    blob,
    thumb,
  };
  await mediaRepo.put(record);
  dropCached(id);
  notify(id);
  return toRef(id);
}

export async function deleteMedia(id: string) {
  await mediaRepo.remove(id);
  dropCached(id);
  notify(id);
}

export const listMedia = (): Promise<MediaMeta[]> => mediaRepo.list();

// ─── resolution: ref → object URLs ───
export interface ResolvedMedia {
  url: string;
  thumbUrl: string; // preview image (= url for images)
  kind: MediaKind;
  name: string;
  type: string;
  missing: boolean;
}

const cache = new Map<string, Promise<ResolvedMedia>>();
const objectUrls = new Map<string, string[]>();

function dropCached(id: string) {
  cache.delete(toRef(id));
  objectUrls.get(id)?.forEach((u) => URL.revokeObjectURL(u));
  objectUrls.delete(id);
}

const EMPTY: ResolvedMedia = { url: '', thumbUrl: '', kind: 'other', name: '', type: '', missing: true };

async function previewForBundled(path: string, kind: MediaKind): Promise<string> {
  if (kind === 'image') return path;
  if (kind !== 'pdf' && kind !== 'video') return '';
  // Pre-generated static preview (scripts/generate-previews.mjs) — no PDF/video decoding needed.
  if (seedPreviews[path]) return seedPreviews[path];
  const key = `thumb:${path}`;
  let blob = await mediaRepo.getCachedThumb(key).catch(() => undefined);
  if (!blob) {
    blob = kind === 'pdf' ? await pdfThumbnail(path).catch(() => undefined) : await videoPoster(path);
    if (blob) await mediaRepo.putCachedThumb(key, blob).catch(() => undefined);
  }
  return blob ? URL.createObjectURL(blob) : '';
}

export function resolveMedia(ref: MediaRef): Promise<ResolvedMedia> {
  if (!ref) return Promise.resolve(EMPTY);
  const hit = cache.get(ref);
  if (hit) return hit;

  const p = (async (): Promise<ResolvedMedia> => {
    if (isUploaded(ref)) {
      const id = mediaId(ref);
      const rec = await mediaRepo.get(id).catch(() => undefined);
      if (!rec) return EMPTY;
      const url = URL.createObjectURL(rec.blob);
      const thumbUrl = rec.thumb ? URL.createObjectURL(rec.thumb) : kindOfMime(rec.type) === 'image' ? url : '';
      objectUrls.set(id, thumbUrl && thumbUrl !== url ? [url, thumbUrl] : [url]);
      return { url, thumbUrl, kind: kindOfMime(rec.type), name: rec.name, type: rec.type, missing: false };
    }
    const kind = kindOfPath(ref);
    const name = decodeURIComponent(ref.split('/').pop() ?? ref);
    const thumbUrl = await previewForBundled(ref, kind);
    return { url: ref, thumbUrl, kind, name, type: '', missing: false };
  })();
  cache.set(ref, p);
  p.catch(() => cache.delete(ref));
  return p;
}

/** React hook: resolves a MediaRef to usable URLs, re-resolving when media changes. */
export function useMedia(ref: MediaRef | undefined) {
  const [state, setState] = useState<{ ref: string; data: ResolvedMedia; loading: boolean }>({
    ref: ref ?? '',
    data: EMPTY,
    loading: !!ref,
  });
  const [gen, setGen] = useState(generation);

  useEffect(() => onMediaChange(() => setGen(generation)), []);

  useEffect(() => {
    let alive = true;
    const r = ref ?? '';
    setState((s) => ({ ref: r, data: s.ref === r ? s.data : EMPTY, loading: !!r }));
    resolveMedia(r).then(
      (data) => alive && setState({ ref: r, data, loading: false }),
      () => alive && setState({ ref: r, data: EMPTY, loading: false }),
    );
    return () => {
      alive = false;
    };
  }, [ref, gen]);

  return { ...state.data, loading: state.loading };
}

/** Every uploaded media id referenced anywhere in the given content objects → where it's used. */
export function collectUsedMediaIds(...contents: (PortfolioContent | null | undefined)[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [ref, where] of collectRefs(...contents)) if (isUploaded(ref)) out.set(mediaId(ref), where);
  return out;
}

/** Every media reference (uploaded or bundled) in the given content → where it's used. */
export function collectRefs(...contents: (PortfolioContent | null | undefined)[]): Map<string, string[]> {
  const used = new Map<string, string[]>();
  const add = (ref: string, where: string) => {
    if (!ref || /^https?:/i.test(ref)) return;
    const arr = used.get(ref) ?? [];
    if (!arr.includes(where)) arr.push(where);
    used.set(ref, arr);
  };
  for (const c of contents) {
    if (!c) continue;
    add(c.profile.profileImage, 'Profile photo');
    add(c.profile.heroImage, 'Hero image');
    add(c.profile.resume, 'Resume');
    add(c.about.image, 'About image');
    c.experience.forEach((e) => add(e.document, `Experience · ${e.company}`));
    c.projects.forEach((p) => {
      add(p.cover, `Project cover · ${p.title}`);
      add(p.demoVideo, `Project video · ${p.title}`);
      p.screenshots.forEach((s) => add(s.ref, `Screenshot · ${p.title}`));
    });
    c.certificates.forEach((ct) => add(ct.file, `Certificate · ${ct.name}`));
  }
  return used;
}

export const formatBytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`;
