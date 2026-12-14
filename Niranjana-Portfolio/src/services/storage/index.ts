/**
 * THE single swap point for persistence.
 *
 * Local-first today: content in localStorage, media in IndexedDB.
 * To connect a backend later, implement ContentRepository / MediaRepository
 * (see ./types.ts) against your API and export them here instead.
 */
import { indexedDbMediaRepo } from './indexedDbMediaRepo';
import { localContentRepo } from './localContentRepo';
import type { ContentRepository, MediaRepository } from './types';

export const contentRepo: ContentRepository = localContentRepo;
export const mediaRepo: MediaRepository = indexedDbMediaRepo;

export type { ContentRepository, MediaMeta, MediaRecord, MediaRepository } from './types';
