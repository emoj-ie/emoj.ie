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

/** Unicode's subgroup labels are for engineers; these are for everyone else. */
const SUBGROUP_NAMES: Record<string, string> = {
  'face-smiling': 'Happy faces',
  'face-affection': 'Loving faces',
  'face-tongue': 'Playful faces',
  'face-neutral-skeptical': 'Unsure faces',
  'face-concerned': 'Sad & worried',
  'face-negative': 'Angry faces',
  'face-sleepy': 'Tired faces',
  'face-unwell': 'Sick faces',
  'face-hand': 'Faces with hands',
  'face-hat': 'Faces with hats',
  'face-glasses': 'Faces with glasses',
  'face-costume': 'Ghosts & robots',
  'cat-face': 'Cat faces',
  'monkey-face': 'Monkey faces',
  emotion: 'Bursts & bubbles',
  heart: 'Hearts',
  'hand-fingers-open': 'Open hands',
  'hand-fingers-partial': 'Hand signs',
  'hand-single-finger': 'Pointing',
  'hand-fingers-closed': 'Fists & thumbs',
  hands: 'Clapping & praying',
  'hand-prop': 'Writing & selfies',
  'body-parts': 'Body parts',
  person: 'People',
  'person-gesture': 'Gestures',
  'person-role': 'Jobs',
  'person-fantasy': 'Fantasy people',
  'person-activity': 'On the move',
  'person-sport': 'Sports people',
  'person-resting': 'Resting',
  'person-symbol': 'Figures',
  family: 'Couples & families',
  'animal-mammal': 'Mammals',
  'animal-bird': 'Birds',
  'animal-amphibian': 'Frogs',
  'animal-reptile': 'Reptiles',
  'animal-marine': 'Sea life',
  'animal-bug': 'Bugs',
  'plant-flower': 'Flowers',
  'plant-other': 'Plants',
  'food-fruit': 'Fruit',
  'food-vegetable': 'Vegetables',
  'food-prepared': 'Meals & snacks',
  'food-asian': 'Asian dishes',
  'food-marine': 'Seafood',
  'food-sweet': 'Sweet things',
  drink: 'Drinks',
  dishware: 'Dishes & cutlery',
  'place-map': 'Maps',
  'place-geographic': 'Landscapes',
  'place-building': 'Buildings',
  'place-religious': 'Places of worship',
  'place-other': 'Landmarks & fairs',
  'transport-ground': 'On the road',
  'transport-water': 'On the water',
  'transport-air': 'In the air',
  hotel: 'Luggage & bell',
  time: 'Clocks',
  'sky-weather': 'Sky & weather',
  event: 'Celebrations',
  'award-medal': 'Medals',
  sport: 'Sports',
  game: 'Games',
  'arts-crafts': 'Arts & crafts',
  clothing: 'Clothes',
  sound: 'Sound',
  music: 'Music',
  'musical-instrument': 'Instruments',
  phone: 'Phones',
  computer: 'Computers',
  'light-video': 'Light & film',
  'book-paper': 'Books & paper',
  money: 'Money',
  mail: 'Post',
  writing: 'Pens & pencils',
  office: 'Office',
  lock: 'Locks & keys',
  tool: 'Tools',
  science: 'Science',
  medical: 'Medical',
  household: 'Household',
  'other-object': 'Other objects',
  'transport-sign': 'Transport signs',
  warning: 'Warnings',
  arrow: 'Arrows',
  religion: 'Religion',
  zodiac: 'Zodiac',
  'av-symbol': 'Play & media',
  gender: 'Gender',
  math: 'Maths',
  punctuation: '! and ?',
  currency: 'Currency',
  'other-symbol': 'More signs',
  keycap: 'Keycaps',
  alphanum: 'Letters & numbers',
  geometric: 'Shapes',
  flag: 'Signal & pride flags',
  'country-flag': 'Country flags',
  'subdivision-flag': 'Regional flags',
  brand: 'Brands',
  'climate-environment': 'Climate',
  'ui-element': 'Interface',
  interaction: 'Touch gestures',
  'regional-indicator': 'Regional letters',
  'symbol-other': 'Licence & other signs',
  'skin-tone': 'Skin tones',
  'hair-style': 'Hair styles',
};

const EXTRAS: Record<string, [en: string, ga: string]> = {
  'extras-openmoji': ['Bonus icons', 'Deilbhíní breise'],
  'extras-unicode': ['Unicode extras', 'Breiseáin Unicode'],
};

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function categoryName(locale: Locale, key: string): string {
  if (EXTRAS[key]) return EXTRAS[key][locale === 'ga' ? 1 : 0];
  const ga = locale === 'ga' && categoryNameGa(key);
  return ga || sentence(PAIRED.has(key) ? key.replace('-', ' & ') : humanize(key));
}

export function subgroupName(locale: Locale, key: string): string {
  const own = locale === 'ga' ? subgroupNameGa(key) : SUBGROUP_NAMES[key];
  // The bonus icons are sorted under the categories' own names too.
  return own ? sentence(own) : categoryName(locale, key);
}
