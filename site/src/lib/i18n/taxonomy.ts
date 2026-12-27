/** Display names for categories and subgroups, in either locale. */
import { humanize } from '../utils/copy-formats';
import type { Locale } from './messages';
import { categoryNameGa, subgroupNameGa } from './taxonomy-ga';

// The dataset keys drop the ampersands Unicode's own group names carry.
const PAIRED = new Set([
  'smileys-emotion',
  'people-body',
  'animals-nature',
  'food-drink',
  'travel-places',
]);

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function categoryName(locale: Locale, key: string): string {
  const ga = locale === 'ga' && categoryNameGa(key);
  return ga || sentence(PAIRED.has(key) ? key.replace('-', ' & ') : humanize(key));
}

export function subgroupName(locale: Locale, key: string): string {
  const ga = locale === 'ga' && subgroupNameGa(key);
  return sentence(ga || humanize(key));
}
