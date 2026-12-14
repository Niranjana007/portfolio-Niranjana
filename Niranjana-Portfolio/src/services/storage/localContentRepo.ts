/** ContentRepository backed by window.localStorage (local-first, single browser). */
import type { PortfolioContent } from '@/data/types';
import type { ContentRepository } from './types';

const KEY_PUBLISHED = 'nt-portfolio:published:v1';
const KEY_DRAFT = 'nt-portfolio:draft:v1';

function read(key: string): unknown | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Quota exceeded is the realistic failure here — surface it to the caller.
    throw new Error(
      'Could not save to browser storage. It may be full — try exporting a backup and removing unused media.',
      { cause: err },
    );
  }
}

export const localContentRepo: ContentRepository = {
  async loadPublished() {
    return read(KEY_PUBLISHED);
  },
  async savePublished(content: PortfolioContent) {
    write(KEY_PUBLISHED, content);
  },
  async loadDraft() {
    return read(KEY_DRAFT);
  },
  async saveDraft(content: PortfolioContent) {
    write(KEY_DRAFT, content);
  },
  async clearDraft() {
    localStorage.removeItem(KEY_DRAFT);
  },
  async clearAll() {
    localStorage.removeItem(KEY_PUBLISHED);
    localStorage.removeItem(KEY_DRAFT);
  },
  subscribe(onChange) {
    const handler = (e: StorageEvent) => {
      if (e.key === null || e.key === KEY_PUBLISHED || e.key === KEY_DRAFT) onChange();
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },
};
