const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-07' → 'Jul 2026', '2026-07-31' → 'Jul 31, 2026', '2026' → '2026'. */
export function formatDate(value: string, withDay = false): string {
  if (!value) return '';
  const [y, m, d] = value.split('-');
  if (!m) return y;
  const mon = MONTHS[Number(m) - 1] ?? '';
  return withDay && d ? `${mon} ${Number(d)}, ${y}` : `${mon} ${y}`;
}

export function formatRange(start: string, end: string, current: boolean): string {
  const s = formatDate(start);
  const e = current ? 'Present' : formatDate(end);
  return e && e !== s ? `${s} – ${e}` : s;
}

/**
 * Lightweight emphasis markup for headings: *word* → italic accent.
 * Returns segments so components can render them without dangerouslySetInnerHTML.
 */
export function emphasis(text: string): { text: string; em: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((t) => (t.startsWith('*') && t.endsWith('*') ? { text: t.slice(1, -1), em: true } : { text: t, em: false }));
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

export const isSafeUrl = (u: string) => /^(https?:|mailto:|tel:|\/)/i.test(u.trim());
