import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { Icon, iconNames, iconRegistry } from '@/components/icons';
import { Modal } from '@/components/ui/Modal';
import { tints, tintBg, type Tint } from '@/theme/tokens';
import { cn } from '@/lib/cn';
import { Field } from './fields';

export function TintPicker({ value, onChange, label = 'Card colour' }: { value: Tint; onChange: (t: Tint) => void; label?: string }) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {tints.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={value === t}
            aria-label={t}
            title={t}
            onClick={() => onChange(t)}
            className={cn(
              'grid size-10 place-items-center rounded-full border transition-transform hover:scale-105',
              tintBg[t],
              value === t ? 'border-ink ring-2 ring-ink/10' : 'border-line',
            )}
          >
            {value === t && <Check className="size-4" />}
          </button>
        ))}
      </div>
    </Field>
  );
}

export function IconPicker({
  value,
  onChange,
  label = 'Icon',
  filter,
  compact,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  filter?: string[];
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const names = (filter ?? iconNames).filter((n) => (n + iconRegistry[n].label).toLowerCase().includes(q.toLowerCase()));
  const aria = `${label}: ${iconRegistry[value]?.label ?? value}. Change icon`;

  const body = (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-lavender/60 transition-colors hover:bg-lavender"
          aria-label={aria}
          title="Change icon"
        >
          <Icon name={value} className="size-4.5" />
        </button>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="field flex h-11 items-center gap-3 text-left" aria-label={aria}>
          <span className="grid size-7 place-items-center rounded-lg bg-lavender">
            <Icon name={value} className="size-4" />
          </span>
          <span className="flex-1 truncate text-sm">{iconRegistry[value]?.label ?? 'Choose an icon'}</span>
          <span className="text-xs text-accent-ink">Change</span>
        </button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Choose an icon" size="md">
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
          <input className="field h-11 pl-10" placeholder="Search icons" value={q} onChange={(e) => setQ(e.target.value)} data-autofocus aria-label="Search icons" />
        </div>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {names.map((n) => (
            <li key={n}>
              <button
                type="button"
                onClick={() => {
                  onChange(n);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full flex-col items-center gap-1.5 rounded-xl border p-3 text-[0.68rem] transition-colors',
                  value === n ? 'border-ink bg-lavender' : 'border-line hover:bg-lavender/60',
                )}
              >
                <Icon name={n} className="size-5" />
                <span className="w-full truncate">{iconRegistry[n].label}</span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );

  return compact ? body : <Field label={label}>{body}</Field>;
}

/** Opens the draft preview in a new tab. The tab is opened synchronously (before any
 *  await) so popup blockers allow it, then pointed at the preview once saving finishes. */
export async function openPreview(saveFirst?: () => Promise<void>, path = '/') {
  const win = window.open('', '_blank');
  try {
    if (saveFirst) await saveFirst();
  } catch (e) {
    win?.close();
    throw e;
  }
  const [base, hash] = path.split('#');
  const url = `${base}${base.includes('?') ? '&' : '?'}preview=draft${hash ? `#${hash}` : ''}`;
  if (win) win.location.href = url;
  else window.open(url, '_blank');
}
