import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { contentStore, useDraft } from '@/data/store';
import type { PortfolioContent } from '@/data/types';
import { useDirty } from './unsaved';

/**
 * Local form state for one slice of the draft.
 *   value / setValue — what the form edits
 *   dirty            — differs from the saved draft
 *   save()           — writes into the draft (persisted; not live until Publish)
 *   reset()          — "Cancel changes": back to the last saved draft
 */
export function useEditor<T>(
  select: (c: PortfolioContent) => T,
  apply: (draft: PortfolioContent, value: T) => void,
) {
  const draft = useDraft();
  const saved = useMemo(() => select(draft), [draft]); // eslint-disable-line react-hooks/exhaustive-deps
  const savedJson = useMemo(() => JSON.stringify(saved), [saved]);
  const [value, setValue] = useState<T>(() => structuredClone(saved));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(value) !== savedJson;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  useDirty(dirty);

  // Saved data changed elsewhere (another tab, publish, discard, import) — follow it unless mid-edit.
  useEffect(() => {
    if (!dirtyRef.current) setValue(JSON.parse(savedJson) as T);
  }, [savedJson]);

  const valueRef = useRef(value);
  valueRef.current = value;

  const selectRef = useRef(select);
  selectRef.current = select;

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const v = structuredClone(valueRef.current);
      await contentStore.saveDraft((d) => apply(d, v));
      // `apply` may normalise (trim, drop empty rows) — reload the form from what was saved
      // so it isn't left looking "unsaved".
      const saved = structuredClone(selectRef.current(contentStore.getState().draft));
      dirtyRef.current = false;
      setValue(saved);
    } finally {
      setSaving(false);
    }
  }, [apply]);

  const reset = useCallback(() => setValue(JSON.parse(savedJson) as T), [savedJson]);

  const patch = useCallback((p: Partial<T>) => setValue((v) => ({ ...v, ...p })), []);

  return { value, setValue, patch, dirty, saving, save, reset };
}
