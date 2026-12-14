/**
 * Central content store.
 *
 *   published  — what visitors see
 *   draft      — the admin's working copy (Save Changes writes here)
 *
 * Publish copies draft → published. Discard copies published → draft.
 * The public site renders the draft only in preview mode (?preview=draft).
 */
import { useSyncExternalStore } from 'react';
import { contentRepo } from '@/services/storage';
import { normalizeContent } from './normalize';
import { cloneSeed } from './seed';
import type { PortfolioContent } from './types';

export interface StoreState {
  status: 'loading' | 'ready';
  published: PortfolioContent;
  draft: PortfolioContent;
  /** true when the draft differs from what's published */
  hasUnpublished: boolean;
  error: string | null;
}

const seed = cloneSeed();
let state: StoreState = {
  status: 'loading',
  published: seed,
  draft: seed,
  hasUnpublished: false,
  error: null,
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function set(patch: Partial<StoreState>) {
  state = { ...state, ...patch };
  emit();
}

const sameContent = (a: PortfolioContent, b: PortfolioContent) => {
  const strip = (c: PortfolioContent) => JSON.stringify({ ...c, updatedAt: '' });
  return strip(a) === strip(b);
};

async function load() {
  try {
    const [rawPub, rawDraft] = await Promise.all([contentRepo.loadPublished(), contentRepo.loadDraft()]);
    const published = rawPub ? normalizeContent(rawPub) : cloneSeed();
    const draft = rawDraft ? normalizeContent(rawDraft) : structuredClone(published);
    set({ status: 'ready', published, draft, hasUnpublished: !sameContent(published, draft), error: null });
  } catch (err) {
    set({ status: 'ready', error: (err as Error).message });
  }
}

let started = false;
export function initContentStore() {
  if (started) return;
  started = true;
  void load();
  contentRepo.subscribe(() => void load()); // other tabs (e.g. admin ↔ preview window)
}

export const contentStore = {
  getState: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  },

  /** Save a new draft. `recipe` receives a deep copy it may mutate or replace. */
  async saveDraft(recipe: (draft: PortfolioContent) => PortfolioContent | void) {
    const copy = structuredClone(state.draft);
    const next = recipe(copy) ?? copy;
    next.updatedAt = new Date().toISOString();
    await contentRepo.saveDraft(next);
    set({ draft: next, hasUnpublished: !sameContent(state.published, next), error: null });
  },

  /** Make the draft live. */
  async publish() {
    const live = structuredClone(state.draft);
    live.updatedAt = new Date().toISOString();
    await contentRepo.savePublished(live);
    await contentRepo.clearDraft();
    set({ published: live, draft: structuredClone(live), hasUnpublished: false });
  },

  /**
   * Edit the live copy directly (without publishing other draft edits). Used only for
   * housekeeping such as removing references to a deleted file.
   */
  async patchPublished(recipe: (live: PortfolioContent) => void) {
    const live = structuredClone(state.published);
    recipe(live);
    await contentRepo.savePublished(live);
    set({ published: live, hasUnpublished: !sameContent(live, state.draft) });
  },

  /** Throw away unpublished edits. */
  async discardDraft() {
    await contentRepo.clearDraft();
    set({ draft: structuredClone(state.published), hasUnpublished: false });
  },

  /** Replace everything (import). Published and draft both become `content`. */
  async replaceAll(content: PortfolioContent) {
    const c = normalizeContent(content);
    await contentRepo.savePublished(c);
    await contentRepo.clearDraft();
    set({ published: c, draft: structuredClone(c), hasUnpublished: false });
  },

  /** Back to the bundled demo content. */
  async resetToSeed() {
    await contentRepo.clearAll();
    const s = cloneSeed();
    set({ published: s, draft: structuredClone(s), hasUnpublished: false });
  },

  reload: load,
};

// ─── hooks ───
export function useStore<T>(select: (s: StoreState) => T): T {
  return useSyncExternalStore(contentStore.subscribe, () => select(state), () => select(state));
}

export const useDraft = () => useStore((s) => s.draft);
export const usePublished = () => useStore((s) => s.published);
export const useStoreStatus = () => useStore((s) => s.status);
export const useHasUnpublished = () => useStore((s) => s.hasUnpublished);

// ─── preview mode for the public site ───
const PREVIEW_KEY = 'nt-portfolio:preview';

export function isPreviewMode(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get('preview');
    if (q === 'draft') sessionStorage.setItem(PREVIEW_KEY, '1');
    if (q === 'off') sessionStorage.removeItem(PREVIEW_KEY);
    return sessionStorage.getItem(PREVIEW_KEY) === '1';
  } catch {
    return false;
  }
}

export function exitPreviewMode() {
  try {
    sessionStorage.removeItem(PREVIEW_KEY);
  } catch {
    /* ignore */
  }
}

/** Content for the public site: the draft while previewing, otherwise the published copy. */
export function useSiteContent(): PortfolioContent {
  const preview = isPreviewMode();
  return useStore((s) => (preview ? s.draft : s.published));
}
