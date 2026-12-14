/**
 * Storage contracts. The rest of the app only talks to these interfaces, so moving
 * from browser storage to a real backend (Supabase, an API, etc.) means writing a new
 * implementation of each and switching it in ./index.ts — nothing else changes.
 */
import type { PortfolioContent } from '@/data/types';

export interface ContentRepository {
  /** The live content shown to visitors. null → nothing saved yet (use seed). */
  loadPublished(): Promise<unknown | null>;
  savePublished(content: PortfolioContent): Promise<void>;

  /** The admin's working copy. null → no draft (draft = published). */
  loadDraft(): Promise<unknown | null>;
  saveDraft(content: PortfolioContent): Promise<void>;
  clearDraft(): Promise<void>;

  /** Remove everything this repository stores. */
  clearAll(): Promise<void>;

  /** Notified when content changes elsewhere (another tab, or a server push). */
  subscribe(onChange: () => void): () => void;
}

export interface MediaMeta {
  id: string;
  name: string;
  type: string; // MIME type
  size: number;
  createdAt: string;
  updatedAt: string;
  width?: number;
  height?: number;
  hasThumb: boolean;
}

export interface MediaRecord extends MediaMeta {
  blob: Blob;
  thumb?: Blob; // preview image for PDFs / videos
}

export interface MediaRepository {
  put(record: MediaRecord): Promise<void>;
  get(id: string): Promise<MediaRecord | undefined>;
  list(): Promise<MediaMeta[]>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;

  /** Cache for generated previews of bundled files (e.g. first page of a seed PDF). */
  getCachedThumb(key: string): Promise<Blob | undefined>;
  putCachedThumb(key: string, blob: Blob): Promise<void>;
}
