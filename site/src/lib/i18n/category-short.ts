import type { Locale } from './messages';

/**
 * One word per category, for tiles. Kept apart from taxonomy.ts because the
 * category wall is on every page and the hundred group names are not.
 * Test the longest at 320px before changing one.
 */
const SHORT: Record<string, [en: string, ga: string]> = {
  'smileys-emotion': ['Smileys', 'Straoiseoga'],
  'people-body': ['People', 'Daoine'],
  'animals-nature': ['Animals', 'Ainmhithe'],
  'food-drink': ['Food', 'Bia'],
  'travel-places': ['Travel', 'Taisteal'],
  activities: ['Activities', 'Gníomhaíochtaí'],
  objects: ['Objects', 'Rudaí'],
  symbols: ['Symbols', 'Siombailí'],
  flags: ['Flags', 'Bratacha'],
};

export function categoryShortName(locale: Locale, key: string): string {
  return SHORT[key]?.[locale === 'ga' ? 1 : 0] ?? key;
}
