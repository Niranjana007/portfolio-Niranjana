import { supabase } from '@/lib/supabase';
import type { MediaMeta, MediaRepository } from './types';

const BUCKET = 'portfolio-media';

async function download(path: string): Promise<Blob> {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw error;
  if (!data) throw new Error(`Media file not found: ${path}`);
  return data;
}

async function readMeta(id: string): Promise<MediaMeta | undefined> {
  const { data, error } = await supabase.storage.from(BUCKET).download(`${id}/meta.json`);
  if (error) return undefined;
  if (!data) return undefined;
  return JSON.parse(await data.text()) as MediaMeta;
}

async function uploadBlob(path: string, blob: Blob, contentType: string) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType,
    upsert: true,
  });
  if (error) throw error;
}

async function removeFolder(id: string) {
  const { data, error } = await supabase.storage.from(BUCKET).list(id);
  if (error) throw error;
  const paths = (data ?? []).map((item) => `${id}/${item.name}`);
  if (!paths.length) return;
  const { error: removeError } = await supabase.storage.from(BUCKET).remove(paths);
  if (removeError) throw removeError;
}

export const supabaseMediaRepo: MediaRepository = {
  async put(record) {
    const meta: MediaMeta = {
      id: record.id,
      name: record.name,
      type: record.type,
      size: record.size,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      width: record.width,
      height: record.height,
      hasThumb: record.hasThumb,
    };

    await uploadBlob(`${record.id}/file`, record.blob, record.type);
    await uploadBlob(
      `${record.id}/meta.json`,
      new Blob([JSON.stringify(meta)], { type: 'application/json' }),
      'application/json',
    );
    if (record.thumb) {
      await uploadBlob(`${record.id}/thumb.webp`, record.thumb, 'image/webp');
    }
  },

  async get(id) {
    const meta = await readMeta(id);
    if (!meta) return undefined;

    const blob = await download(`${id}/file`);
    let thumb: Blob | undefined;
    if (meta.hasThumb) {
      try {
        thumb = await download(`${id}/thumb.webp`);
      } catch {
        thumb = undefined;
      }
    }
    return { ...meta, blob, thumb };
  },

  async list() {
    const { data, error } = await supabase.storage.from(BUCKET).list('', {
      limit: 1000,
      sortBy: { column: 'name', order: 'asc' },
    });
    if (error) throw error;

    const metas = await Promise.all(
      (data ?? [])
        .filter((item) => item.name)
        .map((item) => readMeta(item.name)),
    );
    return metas
      .filter((meta): meta is MediaMeta => Boolean(meta))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async remove(id) {
    await removeFolder(id);
  },

  async clear() {
    const { data, error } = await supabase.storage.from(BUCKET).list('', { limit: 1000 });
    if (error) throw error;
    await Promise.all((data ?? []).map((item) => removeFolder(item.name)));
  },

  async getCachedThumb(key) {
    const id = key.startsWith('thumb:') ? '' : key;
    if (!id) return undefined;
    try {
      return await download(`${id}/thumb.webp`);
    } catch {
      return undefined;
    }
  },

  async putCachedThumb(_key, _blob) {
    // Bundled-file thumbnails do not need remote storage.
  },
};
