/**
 * Collection editing pattern (experience, education, certificates, …):
 *   - list actions (reorder, duplicate, delete) save straight to the draft
 *   - add / edit happens in an ItemSheet with its own form state + Save / Cancel
 */
import { useEffect, useState, type ReactNode } from 'react';
import { Save } from 'lucide-react';
import { contentStore, useDraft } from '@/data/store';
import type { PortfolioContent } from '@/data/types';
import { uid } from '@/data/ids';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useConfirm } from '../hooks/confirm';
import { useToast } from '../hooks/toast';
import { useDirty } from '../hooks/unsaved';
import { arr } from './layout';

type ListKey = 'experience' | 'education' | 'certificates' | 'projects' | 'socials';
type ItemOf<K extends ListKey> = PortfolioContent[K][number];

export function useCollection<K extends ListKey>(key: K, noun: string) {
  const draft = useDraft();
  const list = draft[key] as ItemOf<K>[];
  const confirm = useConfirm();
  const toast = useToast();

  const write = async (fn: (l: ItemOf<K>[]) => ItemOf<K>[], msg?: string) => {
    try {
      await contentStore.saveDraft((d) => {
        (d[key] as ItemOf<K>[]) = fn(d[key] as ItemOf<K>[]);
      });
      if (msg) toast(msg);
    } catch (e) {
      toast((e as Error).message, 'error');
      throw e;
    }
  };

  return {
    list,
    /** `message`: custom toast text, or false for none. */
    save: (item: ItemOf<K>, message: string | false = `${capital(noun)} saved to draft.`) =>
      write((l) => arr.replace(l, item), message || undefined),
    move: (from: number, to: number) => write((l) => arr.move(l, from, to)),
    duplicate: (item: ItemOf<K>, patch: Partial<ItemOf<K>> = {}) =>
      write((l) => {
        const copy = { ...structuredClone(item), ...patch, id: uid(key.slice(0, 4)) } as ItemOf<K>;
        const i = l.findIndex((x) => x.id === item.id);
        const next = [...l];
        next.splice(i + 1, 0, copy);
        return next;
      }, `${capital(noun)} duplicated.`),
    remove: async (item: ItemOf<K>, name: string) => {
      const ok = await confirm({
        title: `Delete this ${noun}?`,
        message: (
          <>
            “{name || `Untitled ${noun}`}” will be removed from your draft. It stays on the live site until you publish.
          </>
        ),
        confirmLabel: 'Delete',
        danger: true,
      });
      if (ok) await write((l) => arr.remove(l, item.id), `${capital(noun)} deleted.`);
      return ok;
    },
  };
}

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Modal form for one item, with dirty tracking and a discard-changes guard on close. */
export function ItemSheet<T>({
  item,
  title,
  onClose,
  onSave,
  validate,
  children,
}: {
  item: T | null;
  title: string;
  onClose: () => void;
  onSave: (v: T) => Promise<void>;
  validate?: (v: T) => string | null;
  children: (value: T, set: (patch: Partial<T>) => void) => ReactNode;
}) {
  const [value, setValue] = useState<T | null>(item);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  useEffect(() => {
    setValue(item ? structuredClone(item) : null);
    setError(null);
  }, [item]);

  const dirty = !!item && !!value && JSON.stringify(item) !== JSON.stringify(value);
  useDirty(dirty);

  const close = async () => {
    if (dirty && !(await confirm({ title: 'Discard changes?', message: 'Your edits to this item haven’t been saved.', confirmLabel: 'Discard', danger: true }))) return;
    onClose();
  };

  const save = async () => {
    if (!value) return;
    const err = validate?.(value) ?? null;
    setError(err);
    if (err) return;
    setSaving(true);
    try {
      await onSave(value);
      onClose();
    } catch {
      /* toast already shown */
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={!!item}
      onClose={close}
      title={title}
      size="lg"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {error ? (
            <p className="text-sm text-[#a3434f]" role="alert">
              {error}
            </p>
          ) : (
            <p className="text-xs text-ink-soft">Saved changes go to your draft — publish to make them live.</p>
          )}
          <div className="grid grid-cols-2 gap-2 sm:ml-auto sm:flex">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving} icon={<Save className="size-4" />}>
              Save
            </Button>
          </div>
        </div>
      }
    >
      {value && <div className="space-y-5 pb-2">{children(value, (p) => setValue((v) => (v ? { ...v, ...p } : v)))}</div>}
    </Modal>
  );
}

/** A list row card with title, meta, thumbnail and actions. */
export function Row({
  title,
  meta,
  thumb,
  actions,
  onOpen,
  badge,
}: {
  title: string;
  meta?: ReactNode;
  thumb?: ReactNode;
  actions: ReactNode;
  onOpen: () => void;
  badge?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[1.25rem] border border-line bg-white p-3 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-lift)] sm:flex-row sm:items-center sm:pr-2">
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-4 rounded-xl p-1 text-left">
        {thumb}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate font-display text-xl leading-tight">{title || 'Untitled'}</span>
            {badge}
          </span>
          {meta && <span className="mt-0.5 block truncate text-xs text-ink-soft">{meta}</span>}
        </span>
      </button>
      <div className="flex items-center justify-end gap-0.5 border-t border-line pt-2 sm:border-0 sm:pt-0">{actions}</div>
    </div>
  );
}
