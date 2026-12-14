/**
 * JSON backup: content + every uploaded media file (as data URLs) in one file.
 * Bundled /seed files are referenced by path and are not embedded.
 */
import { contentStore } from '@/data/store';
import { normalizeContent } from '@/data/normalize';
import type { PortfolioContent } from '@/data/types';
import { announceMediaReset, clearMediaCache } from './media';
import { mediaRepo, type MediaRecord } from './storage';

const FORMAT = 'nt-portfolio-backup';

interface BackupMedia {
  id: string;
  name: string;
  type: string;
  size: number;
  createdAt: string;
  updatedAt: string;
  width?: number;
  height?: number;
  data: string;
  thumb?: string;
}

interface BackupFile {
  format: typeof FORMAT;
  version: 1;
  exportedAt: string;
  content: PortfolioContent; // the published content
  draft: PortfolioContent | null; // unpublished edits, if any
  media: BackupMedia[];
}

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });

const dataUrlToBlob = async (d: string) => (await fetch(d)).blob();

export async function exportBackup(): Promise<{ blob: Blob; filename: string }> {
  const s = contentStore.getState();
  const metas = await mediaRepo.list();
  const media: BackupMedia[] = [];
  for (const m of metas) {
    const rec = await mediaRepo.get(m.id);
    if (!rec) continue;
    media.push({
      id: rec.id,
      name: rec.name,
      type: rec.type,
      size: rec.size,
      createdAt: rec.createdAt,
      updatedAt: rec.updatedAt,
      width: rec.width,
      height: rec.height,
      data: await blobToDataUrl(rec.blob),
      thumb: rec.thumb ? await blobToDataUrl(rec.thumb) : undefined,
    });
  }
  const file: BackupFile = {
    format: FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    content: s.published,
    draft: s.hasUnpublished ? s.draft : null,
    media,
  };
  const stamp = new Date().toISOString().slice(0, 10);
  return {
    blob: new Blob([JSON.stringify(file)], { type: 'application/json' }),
    filename: `portfolio-backup-${stamp}.json`,
  };
}

/** Validates and restores a backup. Replaces all current content and uploaded media. */
export async function importBackup(file: File): Promise<{ mediaCount: number }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error('This file isn’t valid JSON.');
  }
  const b = parsed as Partial<BackupFile>;
  // Accept either a full backup or a bare content object.
  const isBackup = b && b.format === FORMAT;
  const rawContent = isBackup ? b.content : parsed;
  if (!rawContent || typeof rawContent !== 'object' || !('profile' in (rawContent as object)))
    throw new Error('This doesn’t look like a portfolio backup (no profile found).');

  const content = normalizeContent(rawContent);
  const media = isBackup && Array.isArray(b.media) ? b.media : [];

  await mediaRepo.clear();
  for (const m of media) {
    const rec: MediaRecord = {
      id: m.id,
      name: m.name,
      type: m.type,
      size: m.size,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
      width: m.width,
      height: m.height,
      hasThumb: !!m.thumb,
      blob: await dataUrlToBlob(m.data),
      thumb: m.thumb ? await dataUrlToBlob(m.thumb) : undefined,
    };
    await mediaRepo.put(rec);
  }
  clearMediaCache();
  await contentStore.replaceAll(content);
  if (isBackup && b.draft) await contentStore.saveDraft(() => normalizeContent(b.draft));
  announceMediaReset();
  return { mediaCount: media.length };
}

/** Remove all saved content and uploads, returning to the bundled demo content. */
export async function resetAll() {
  await mediaRepo.clear();
  clearMediaCache();
  await contentStore.resetToSeed();
  announceMediaReset();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
