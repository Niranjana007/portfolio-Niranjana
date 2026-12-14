/** Admin page scaffolding: header, panels, save bar, sortable rows, empty states. */
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Eye, RotateCcw, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { easeLux } from '@/theme/motion';
import { cn } from '@/lib/cn';
import { IconBtn } from './fields';

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] leading-tight">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  children,
  className,
  actions,
}: {
  title?: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section className={cn('rounded-[1.5rem] border border-line bg-white p-5 shadow-[var(--shadow-soft)] sm:p-7', className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-2xl leading-tight">{title}</h2>}
            {description && <p className="mt-1 text-xs leading-relaxed text-ink-soft">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="space-y-5">{children}</div>
    </section>
  );
}

/** Sticky bar that appears when a form has unsaved edits. */
export function SaveBar({
  dirty,
  saving,
  onSave,
  onCancel,
  onPreview,
}: {
  dirty: boolean;
  saving?: boolean;
  onSave: () => void;
  onCancel: () => void;
  onPreview?: () => void;
}) {
  return (
    <AnimatePresence>
      {dirty && (
        <motion.div
          className="sticky bottom-3 z-30 mt-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.45, ease: easeLux }}
        >
          <div className="flex flex-col gap-3 rounded-[1.25rem] border border-accent/40 bg-white/95 p-3 shadow-[var(--shadow-lift)] backdrop-blur sm:flex-row sm:items-center sm:pl-5">
            <p className="flex items-center gap-2 text-sm">
              <span className="size-2 rounded-full bg-[#e0a46a]" aria-hidden />
              You have unsaved changes
            </p>
            <div className="grid grid-cols-3 gap-2 sm:ml-auto sm:flex">
              <Button variant="ghost" size="sm" icon={<RotateCcw className="size-3.5" />} onClick={onCancel} disabled={saving}>
                Cancel
              </Button>
              {onPreview && (
                <Button variant="secondary" size="sm" icon={<Eye className="size-3.5" />} onClick={onPreview} disabled={saving}>
                  Preview
                </Button>
              )}
              <Button size="sm" icon={<Save className="size-3.5" />} onClick={onSave} loading={saving} className={cn(!onPreview && 'col-span-2')}>
                Save changes
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MoveButtons({ index, count, onMove, label }: { index: number; count: number; onMove: (from: number, to: number) => void; label: string }) {
  return (
    <div className="flex">
      <IconBtn label={`Move ${label} up`} onClick={() => onMove(index, index - 1)} disabled={index === 0}>
        <ArrowUp className="size-4" />
      </IconBtn>
      <IconBtn label={`Move ${label} down`} onClick={() => onMove(index, index + 1)} disabled={index === count - 1}>
        <ArrowDown className="size-4" />
      </IconBtn>
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[1.5rem] border border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-lavender text-accent-ink">{icon}</span>
      <p className="mt-4 font-display text-2xl">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-soft">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Immutable array helpers for list editors. */
export const arr = {
  move<T>(list: T[], from: number, to: number): T[] {
    if (to < 0 || to >= list.length) return list;
    const next = [...list];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    return next;
  },
  replace<T extends { id: string }>(list: T[], item: T): T[] {
    return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
  },
  remove<T extends { id: string }>(list: T[], id: string): T[] {
    return list.filter((x) => x.id !== id);
  },
};
