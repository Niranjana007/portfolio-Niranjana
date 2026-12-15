
/**
 * Central persistence configuration.
 * Portfolio content uses Supabase.
 * Uploaded media uses Supabase Storage, with IndexedDB kept as a local fallback cache.
 */
import { indexedDbMediaRepo } from './indexedDbMediaRepo';
import { supabaseContentRepo } from './supabaseContentRepo';
import { supabaseMediaRepo } from './supabaseMediaRepo';

import type {
  ContentRepository,
  MediaRepository,
} from './types';

export const contentRepo: ContentRepository = supabaseContentRepo;

export const mediaRepo: MediaRepository = {
  async put(record) {
    await supabaseMediaRepo.put(record);
    await indexedDbMediaRepo.put(record).catch(() => undefined);
  },
  async get(id) {
    try {
      const remote = await supabaseMediaRepo.get(id);
      if (remote) return remote;
    } catch {
      // Offline or migration-in-progress: IndexedDB remains available.
    }
    return indexedDbMediaRepo.get(id);
  },
  async list() {
    try {
      return await supabaseMediaRepo.list();
    } catch {
      return indexedDbMediaRepo.list();
    }
  },
  async remove(id) {
    await Promise.all([
      supabaseMediaRepo.remove(id).catch(() => undefined),
      indexedDbMediaRepo.remove(id),
    ]);
  },
  async clear() {
    await Promise.all([
      supabaseMediaRepo.clear().catch(() => undefined),
      indexedDbMediaRepo.clear(),
    ]);
  },
  async getCachedThumb(key) {
    try {
      const remote = await supabaseMediaRepo.getCachedThumb(key);
      if (remote) return remote;
    } catch {
      // Continue to the browser cache.
    }
    return indexedDbMediaRepo.getCachedThumb(key);
  },
  async putCachedThumb(key, blob) {
    await indexedDbMediaRepo.putCachedThumb(key, blob);
  },
};

export type {
  ContentRepository,
  MediaMeta,
  MediaRecord,
  MediaRepository,
} from './types';
