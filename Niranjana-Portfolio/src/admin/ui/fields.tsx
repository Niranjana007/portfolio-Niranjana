/** Admin form controls — consistent labels, hints, errors and touch-friendly sizes. */
import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Field({
  label,
  hint,
  error,
  children,
  className,
  htmlFor,
  optional,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
  htmlFor?: string;
  optional?: boolean;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-2 text-[0.8rem] font-medium text-ink">
        <span>{label}</span>
        {optional && <span className="text-[0.7rem] font-normal text-ink-soft">Optional</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-[#a3434f]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  wrapClass?: string;
};

export function TextInput({ label, value, onChange, hint, error, optional, wrapClass, className, ...rest }: InputProps) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id} optional={optional} className={wrapClass}>
      <input
        id={id}
        className={cn('field h-11', error && '!border-[#e3a9b2]', className)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error || undefined}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  error,
  optional,
  rows = 4,
  wrapClass,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  rows?: number;
  wrapClass?: string;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id} optional={optional} className={wrapClass}>
      <textarea
        id={id}
        rows={rows}
        className={cn('field resize-y leading-relaxed', error && '!border-[#e3a9b2]')}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function Select<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
  wrapClass,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  hint?: ReactNode;
  wrapClass?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id} className={wrapClass}>
      <div className="relative">
        <select id={id} className="field h-11 appearance-none pr-10" value={value} onChange={(e) => onChange(e.target.value as T)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
      </div>
    </Field>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-3">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{hint}</p>}
      </div>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors duration-300',
          checked ? 'bg-ink' : 'bg-line',
        )}
      >
        <span
          className={cn(
            'absolute top-1 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-[var(--ease-lux)]',
            checked ? 'translate-x-6' : 'translate-x-1',
          )}
        />
      </button>
    </div>
  );
}

/** Editable list of strings (bullets, paragraphs, objectives…). */
export function ListInput({
  label,
  items,
  onChange,
  hint,
  multiline,
  addLabel = 'Add item',
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
  hint?: ReactNode;
  multiline?: boolean;
  addLabel?: string;
  placeholder?: string;
}) {
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <Field label={label} hint={hint}>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-3 w-5 shrink-0 text-right font-display text-sm italic text-accent-ink">{i + 1}</span>
            {multiline ? (
              <textarea
                className="field min-h-20 flex-1 resize-y"
                rows={3}
                value={item}
                placeholder={placeholder}
                aria-label={`${label} ${i + 1}`}
                onChange={(e) => set(i, e.target.value)}
              />
            ) : (
              <input
                className="field h-11 flex-1"
                value={item}
                placeholder={placeholder}
                aria-label={`${label} ${i + 1}`}
                onChange={(e) => set(i, e.target.value)}
              />
            )}
            <div className="flex shrink-0 flex-col sm:flex-row">
              <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                ↑
              </IconBtn>
              <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                ↓
              </IconBtn>
              <IconBtn label={`Remove ${label.toLowerCase()} ${i + 1}`} onClick={() => remove(i)}>
                <X className="size-4" />
              </IconBtn>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-full border border-dashed border-accent/60 px-4 text-sm text-accent-ink transition-colors hover:bg-lavender"
      >
        <Plus className="size-4" /> {addLabel}
      </button>
    </Field>
  );
}

/** Tag input: type and press Enter or comma. */
export function TagInput({
  label,
  tags,
  onChange,
  hint,
  suggestions = [],
  placeholder = 'Type and press Enter',
}: {
  label: string;
  tags: string[];
  onChange: (v: string[]) => void;
  hint?: ReactNode;
  suggestions?: string[];
  placeholder?: string;
}) {
  const id = useId();
  const [text, setText] = useState('');
  const add = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()));
    if (parts.length) onChange([...tags, ...parts]);
    setText('');
  };
  const unused = suggestions.filter((s) => !tags.includes(s)).slice(0, 10);
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="field flex min-h-11 flex-wrap items-center gap-1.5 !py-1.5">
        {tags.map((t, i) => (
          <span key={t + i} className="inline-flex items-center gap-1 rounded-full bg-lavender px-3 py-1 text-xs">
            {t}
            <button
              type="button"
              onClick={() => onChange(tags.filter((_, j) => j !== i))}
              className="grid size-4 place-items-center rounded-full hover:bg-white"
              aria-label={`Remove ${t}`}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className="min-w-32 flex-1 bg-transparent py-1 text-sm outline-none"
          value={text}
          placeholder={tags.length ? '' : placeholder}
          onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add(text);
            } else if (e.key === 'Backspace' && !text && tags.length) onChange(tags.slice(0, -1));
          }}
          onBlur={() => text && add(text)}
        />
      </div>
      {unused.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {unused.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange([...tags, s])}
              className="rounded-full border border-line px-2.5 py-1 text-[0.72rem] text-ink-soft hover:border-accent hover:text-ink"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </Field>
  );
}

export function IconBtn({
  label,
  onClick,
  children,
  disabled,
  className,
  tone = 'default',
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
  tone?: 'default' | 'danger';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full text-ink-soft transition-colors disabled:opacity-30',
        tone === 'danger' ? 'hover:bg-[#fbe3e3] hover:text-[#8a2f2f]' : 'hover:bg-lavender hover:text-ink',
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Simple URL check used by forms (empty is allowed). */
export function urlError(v: string, { allowMailto = false } = {}): string | undefined {
  if (!v.trim()) return undefined;
  const ok = allowMailto ? /^(https?:\/\/|mailto:)\S+$/i : /^https?:\/\/\S+\.\S+/i;
  return ok.test(v.trim()) ? undefined : allowMailto ? 'Use a full link starting with https:// or mailto:' : 'Use a full link starting with https://';
}
