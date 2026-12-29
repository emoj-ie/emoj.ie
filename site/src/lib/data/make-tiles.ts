/** Build-time side of tiles.ts: turns dataset entries into grid tuples. */
import type { Comparison } from './comparisons';
import type { Locale } from '../i18n/messages';
import { gaEntryForHex } from '../i18n/ga-slugs';
import { rendersNatively } from './popular';
import { slugify } from './slug';
import type { Tile } from './tiles';
import type { Category, EmojiEntry, Subgroup } from './types';

export function toTile(e: EmojiEntry, locale: Locale): Tile {
  const ga = locale === 'ga' ? gaEntryForHex(e.hexcode) : null;
  const name = ga?.annotation ?? e.annotation;
  const slug = ga?.slug ?? e.slug;
  const tile: Tile = [
    e.emoji,
    e.hexLower,
    name,
    slug === slugify(name) ? 0 : slug,
    rendersNatively(e) ? 0 : 1,
    name === e.annotation ? 0 : e.annotation,
  ];
  while (tile.at(-1) === 0) tile.pop();
  return tile;
}

/** The two sides of a comparison tile, which shows no names of its own. */
export function comparedTiles(c: Comparison, entries: EmojiEntry[]): { a: Tile; b: Tile } {
  const side = (slug: string) =>
    toTile(
      entries.find((e) => !e.isVariant && e.pageSlug === slug)!,
      'en'
    );
  return { a: side(c.aSlug), b: side(c.bSlug) };
}

/** OpenMoji's own icons have no real character behind most of them. */
export const isPictureOnly = (group: string) => group === 'extras-openmoji';

/** Base emoji of a subgroup in reading order; countries go Ireland, then A–Z. */
export function subgroupEmoji(sg: Subgroup, locale: Locale): EmojiEntry[] {
  const list = sg.emojis.filter((e) => !e.isVariant);
  if (sg.key !== 'country-flag') return list;
  const name = (e: EmojiEntry) =>
    (locale === 'ga' && gaEntryForHex(e.hexcode)?.annotation) || e.annotation;
  const first = (e: EmojiEntry) => (e.hexcode === '1F1EE-1F1EA' ? 0 : 1);
  return list.sort((a, b) => first(a) - first(b) || name(a).localeCompare(name(b), locale));
}

/** Subgroups in Unicode's order (faces, then hearts), not alphabetical. */
export function orderedSubgroups(category: Category): Subgroup[] {
  const at = (sg: Subgroup) => Math.min(...sg.emojis.map((e) => e.order));
  return category.subgroups
    .filter((sg) => sg.emojis.some((e) => !e.isVariant))
    .sort((a, b) => at(a) - at(b));
}
