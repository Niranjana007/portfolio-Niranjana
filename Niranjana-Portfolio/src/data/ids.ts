export function uid(prefix = 'id'): string {
  const rnd =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${rnd}`;
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'project'
  );
}

/** Ensure a slug is unique among existing ones by suffixing -2, -3, … */
export function uniqueSlug(base: string, taken: string[]): string {
  const s = slugify(base);
  if (!taken.includes(s)) return s;
  let n = 2;
  while (taken.includes(`${s}-${n}`)) n++;
  return `${s}-${n}`;
}
