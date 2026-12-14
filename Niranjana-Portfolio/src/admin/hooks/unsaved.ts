/**
 * Unsaved-changes tracking for the admin.
 *
 * Any editor calls useDirty(key, isDirty). AdminLayout reads the combined state once
 * to block in-app navigation (react-router's useBlocker allows only one blocker) and
 * to warn before closing / reloading the tab.
 */
import { useEffect, useId, useSyncExternalStore } from 'react';

const dirty = new Set<string>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const unsaved = {
  any: () => dirty.size > 0,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  },
  clearAll() {
    dirty.clear();
    emit();
  },
};

export function useDirty(isDirty: boolean) {
  const key = useId();
  useEffect(() => {
    const had = dirty.has(key);
    if (isDirty && !had) dirty.add(key);
    if (!isDirty && had) dirty.delete(key);
    if (had !== isDirty) emit();
  }, [key, isDirty]);
  useEffect(
    () => () => {
      if (dirty.delete(key)) emit();
    },
    [key],
  );
}

export const useAnyDirty = () => useSyncExternalStore(unsaved.subscribe, unsaved.any, unsaved.any);
