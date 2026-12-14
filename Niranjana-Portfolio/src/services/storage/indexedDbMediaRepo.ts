/** MediaRepository backed by IndexedDB — stores uploaded images, PDFs and videos as Blobs. */
import type { MediaMeta, MediaRecord, MediaRepository } from './types';

const DB_NAME = 'nt-portfolio-media';
const DB_VERSION = 1;
const STORE_MEDIA = 'media';
const STORE_THUMBS = 'thumbs';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_MEDIA)) db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(STORE_THUMBS)) db.createObjectStore(STORE_THUMBS);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  dbPromise.catch(() => (dbPromise = null));
  return dbPromise;
}

function tx<T>(store: string, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const req = run(t.objectStore(store));
        t.oncomplete = () => resolve(req.result);
        t.onerror = () => reject(t.error ?? req.error);
        t.onabort = () => reject(t.error ?? new Error('Storage transaction aborted (storage may be full).'));
      }),
  );
}

const toMeta = ({ blob: _b, thumb: _t, ...meta }: MediaRecord): MediaMeta => meta;

export const indexedDbMediaRepo: MediaRepository = {
  async put(record) {
    await tx(STORE_MEDIA, 'readwrite', (s) => s.put(record));
  },
  async get(id) {
    return tx<MediaRecord | undefined>(STORE_MEDIA, 'readonly', (s) => s.get(id));
  },
  async list() {
    const all = await tx<MediaRecord[]>(STORE_MEDIA, 'readonly', (s) => s.getAll());
    return all.map(toMeta).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async remove(id) {
    await tx(STORE_MEDIA, 'readwrite', (s) => s.delete(id));
  },
  async clear() {
    await tx(STORE_MEDIA, 'readwrite', (s) => s.clear());
    await tx(STORE_THUMBS, 'readwrite', (s) => s.clear());
  },
  async getCachedThumb(key) {
    return tx<Blob | undefined>(STORE_THUMBS, 'readonly', (s) => s.get(key));
  },
  async putCachedThumb(key, blob) {
    await tx(STORE_THUMBS, 'readwrite', (s) => s.put(blob, key));
  },
};
