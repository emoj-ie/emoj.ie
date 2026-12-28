import type { EmojiEntry } from './types';

const NON_ASCII_MARKS = /\p{Diacritic}/gu;
const NON_SLUG_CHARS = /[^a-z0-9\s-]/g;
const WHITESPACE = /\s+/g;
const DASH_RUNS = /-+/g;

export function normalizeHex(hexcode = ''): string {
  return String(hexcode).trim().toLowerCase().replace(/\s+/g, '-');
}

export function slugify(input = ''): string {
  const base = String(input)
    .normalize('NFKD')
    .replace(NON_ASCII_MARKS, '')
    .toLowerCase()
    .replace(NON_SLUG_CHARS, ' ')
    .replace(WHITESPACE, '-')
    .replace(DASH_RUNS, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');

  return base || 'emoji';
}

export function toBaseAnnotationKey(annotation = ''): string {
  let value = String(annotation).normalize('NFKD').replace(NON_ASCII_MARKS, '').toLowerCase();

  // Skin tone variants are represented as "name: ... skin tone".
  value = value.replace(/:\s*[^:]*skin tone\b/g, '');

  // Directional variants usually end in "facing right".
  value = value.replace(/\s+facing right\b/g, '');

  // Gendered variants often have man/woman base forms.
  value = value.replace(/^woman\s+/, 'person ');
  value = value.replace(/^man\s+/, 'person ');

  return value
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(WHITESPACE, ' ')
    .trim();
}

export function isLikelyVariantAnnotation(annotation = ''): boolean {
  const value = String(annotation).toLowerCase();
  return (
    value.includes('skin tone') ||
    value.includes('facing right') ||
    /^man\s/.test(value) ||
    /^woman\s/.test(value)
  );
}

export function ensureTrailingSlash(route = ''): string {
  const clean = String(route).replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? `${clean}/` : '';
}

type SlugEntry = Pick<EmojiEntry, 'hexLower' | 'slug' | 'group' | 'isVariant'>;

/**
 * Build a map from hexLower to unique pageSlug for all non-variant entries.
 * A published address is kept. A new emoji gets its plain name when it is
 * free, or when only an icon of OpenMoji's own has it (the icon moves);
 * otherwise, and whenever two are new, the name gets a hex suffix:
 * {slug}-{hexLower}.
 */
export function buildSlugMap(
  entries: SlugEntry[],
  previous: Record<string, string> = {}
): Map<string, string> {
  const pages = entries.filter((e) => !e.isVariant);
  const published = (e: SlugEntry) => previous[e.hexLower.toUpperCase()];
  const isExtra = (e: SlugEntry) => e.group.startsWith('extras-');
  const suffixed = (e: SlugEntry) => `${e.slug}-${e.hexLower}`;

  const owners = new Map<string, SlugEntry>();
  for (const e of pages) if (published(e)) owners.set(published(e), e);

  const fresh = new Map<string, SlugEntry[]>();
  for (const e of pages) {
    if (!published(e)) fresh.set(e.slug, [...(fresh.get(e.slug) ?? []), e]);
  }

  const result = new Map<string, string>();
  for (const e of pages) if (published(e)) result.set(e.hexLower, published(e));
  for (const [slug, claimants] of fresh) {
    const owner = owners.get(slug);
    const takes = claimants.length === 1 && (!owner || (isExtra(owner) && !isExtra(claimants[0])));
    for (const e of claimants) result.set(e.hexLower, takes ? slug : suffixed(e));
    if (takes && owner) result.set(owner.hexLower, suffixed(owner));
  }
  return result;
}
