/** Design-system tokens shared by components that need colour values in JS. */

export const palette = {
  ivory: '#FFFCF6',
  white: '#FFFFFF',
  cream: '#F8F3EA',
  pink: '#FCECEF',
  lavender: '#F0EBFA',
  mint: '#EDF5EC',
  blue: '#EDF5FA',
  butter: '#FFF7DF',
  peach: '#FCEDE3',
  lavenderDeep: '#DDD5F2',
  pinkDeep: '#F4DCE2',
  mintDeep: '#DCE8D9',
  butterDeep: '#F5EBC5',
  blueDeep: '#DCEAF4',
  mauve: '#B8A5C8',
  brown: '#75665C',
  ink: '#343039',
} as const;

/** Card tints, cycled through so neighbouring cards never share a colour. */
export const tints = ['lavender', 'pink', 'mint', 'butter', 'blue', 'peach'] as const;
export type Tint = (typeof tints)[number];

export const tintBg: Record<Tint, string> = {
  lavender: 'bg-lavender',
  pink: 'bg-pink',
  mint: 'bg-mint',
  butter: 'bg-butter',
  blue: 'bg-blue',
  peach: 'bg-peach',
};

export const tintDeep: Record<Tint, string> = {
  lavender: 'bg-lavender-deep',
  pink: 'bg-pink-deep',
  mint: 'bg-mint-deep',
  butter: 'bg-butter-deep',
  blue: 'bg-blue-deep',
  peach: 'bg-pink-deep',
};

export const tintAt = (i: number): Tint => tints[((i % tints.length) + tints.length) % tints.length];

/** Theme colours the admin may override (Website Settings → Theme). */
export interface ThemeColors {
  accent: string;
  accentInk: string;
  ink: string;
  background: string;
}

export const defaultThemeColors: ThemeColors = {
  accent: '#B8A5C8',
  accentInk: '#6E5A82',
  ink: '#343039',
  background: '#FFFCF6',
};

export function applyThemeColors(c: Partial<ThemeColors>) {
  const root = document.documentElement.style;
  const merged = { ...defaultThemeColors, ...c };
  root.setProperty('--accent', merged.accent);
  root.setProperty('--accent-ink', merged.accentInk);
  root.setProperty('--ink', merged.ink);
  root.setProperty('--ivory', merged.background);
}
