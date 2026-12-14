/**
 * Make stored / imported content safe to render: fill any fields missing from older
 * saves or hand-edited JSON with defaults, so a partial object never crashes the site.
 */
import { tints, type Tint } from '@/theme/tokens';
import { cloneSeed } from './seed';
import { SCHEMA_VERSION, type PortfolioContent } from './types';

type AnyRec = Record<string, unknown>;

const isObj = (v: unknown): v is AnyRec => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Merge `value` over `base`, keeping base's shape for objects; arrays are taken from value. */
function mergeShape<T>(base: T, value: unknown): T {
  if (value === undefined || value === null) return base;
  if (Array.isArray(base)) return (Array.isArray(value) ? value : base) as T;
  if (isObj(base)) {
    if (!isObj(value)) return base;
    const out: AnyRec = { ...base };
    for (const k of Object.keys(value)) {
      out[k] = k in base ? mergeShape((base as AnyRec)[k], value[k]) : value[k];
    }
    return out as T;
  }
  return (typeof value === typeof base ? value : base) as T;
}

/** Merge each array item over an item template. A missing array falls back to `fallback`. */
function items<T>(template: T, arr: unknown, fallback: T[] = []): T[] {
  if (!Array.isArray(arr)) return fallback;
  return arr.filter(isObj).map((v) => mergeShape(structuredClone(template), v));
}

const asTint = (t: unknown, i: number): Tint =>
  tints.includes(t as Tint) ? (t as Tint) : tints[i % tints.length];

export function normalizeContent(raw: unknown): PortfolioContent {
  const seed = cloneSeed();
  if (!isObj(raw)) return seed;

  const out = mergeShape(seed, raw);
  out.schemaVersion = SCHEMA_VERSION;

  out.experience = items(seed.experience[0], raw.experience, seed.experience);
  out.education = items(seed.education[0], raw.education, seed.education);
  out.projects = items(seed.projects[0], raw.projects, seed.projects).map((p, i) => ({
    ...p,
    tint: asTint(p.tint, i),
    screenshots: items({ id: '', ref: '', caption: '' }, p.screenshots),
  }));
  out.certificates = items(seed.certificates[0], raw.certificates, seed.certificates).map((c, i) => ({
    ...c,
    tint: asTint(c.tint, i),
  }));
  out.socials = items(seed.socials[0], raw.socials, seed.socials);
  out.skills = items({ ...seed.skills[0], skills: [] }, raw.skills, seed.skills).map((c, i) => ({
    ...c,
    tint: asTint(c.tint, i),
    skills: items(seed.skills[0].skills[0], c.skills),
  }));
  out.about.journey = items(
    seed.about.journey[0],
    (raw.about as AnyRec | undefined)?.journey,
    seed.about.journey,
  );
  out.about.highlights = items(
    seed.about.highlights[0],
    (raw.about as AnyRec | undefined)?.highlights,
    seed.about.highlights,
  );
  return out;
}
