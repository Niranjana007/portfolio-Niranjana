
/**
 * Central persistence configuration.
 * Portfolio content uses Supabase.
 * Uploaded media remains in IndexedDB temporarily.
 */
import { indexedDbMediaRepo } from './indexedDbMediaRepo';
import { supabaseContentRepo } from './supabaseContentRepo';

import type {
  ContentRepository,
  MediaRepository,
} from './types';

export const contentRepo: ContentRepository = supabaseContentRepo;

export const mediaRepo: MediaRepository = indexedDbMediaRepo;

export type {
  ContentRepository,
  MediaMeta,
  MediaRecord,
  MediaRepository,
} from './types';
