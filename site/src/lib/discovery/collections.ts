/**
 * Curated collections (issue #20): hand-authored, prerendered as
 * /collections/{slug}/ landing pages. Hexcodes are canonical dataset form
 * (uppercase, FE0F-less where the dataset drops it) — a vitest fixture
 * asserts every member resolves, so a typo fails CI, not production.
 */

import { COLLECTIONS_GA } from '../i18n/ga-editorial';
import type { Locale } from '../i18n/messages';

export interface Collection {
  slug: string;
  title: string;
  /** Two sentences, editorial voice. */
  blurb: string;
  hexcodes: string[];
}

export const COLLECTIONS: Collection[] = [
  {
    slug: 'party-time',
    title: 'Party Time 🎉',
    blurb:
      'Everything you need to start the celebration, no venue required. Confetti first, questions later.',
    hexcodes: [
      '1F389',
      '1F38A',
      '1F973',
      '1F388',
      '1F37E',
      '1F942',
      '1FA85',
      '1F3B6',
      '1F3A4',
      '1F37B',
      '1FAA9',
      '1F386',
      '1F3B8',
      '1F3AA',
    ],
  },
  {
    slug: 'cozy-night-in',
    title: 'Cozy Night In 🕯️',
    blurb: 'Blanket on, phone on silent, world politely declined. These are the soft hours.',
    hexcodes: [
      '1F56F',
      '1F9E6',
      '2615',
      '1F375',
      '1F9F8',
      '1F4FA',
      '1F6CB',
      '1F319',
      '1F4A4',
      '1F9E3',
      '1F36B',
      '1F4D6',
      '1F3E0',
      '1F943',
    ],
  },
  {
    slug: 'food-fight',
    title: 'Food Fight 🍕',
    blurb:
      'The main characters of every craving, assembled in one dangerous place. Browse hungry at your own risk.',
    hexcodes: [
      '1F355',
      '1F354',
      '1F35F',
      '1F32E',
      '1F363',
      '1F35C',
      '1F369',
      '1F366',
      '1F370',
      '1F36A',
      '1F95E',
      '1F32D',
      '1F959',
      '1F9C0',
      '1F353',
      '1F349',
    ],
  },
  {
    slug: 'nature-walk',
    title: 'Nature Walk 🌿',
    blurb:
      'Fresh air for your keyboard. Take the scenic route through leaves, light and little creatures.',
    hexcodes: [
      '1F33F',
      '1F333',
      '1F33B',
      '1F344',
      '1F98B',
      '1F41D',
      '1F426',
      '1F99D',
      '1F994',
      '1F331',
      '1F342',
      '1F343',
      '26F0',
      '1F304',
      '1F327',
    ],
  },
  {
    slug: 'love-notes',
    title: 'Love Notes 💌',
    blurb:
      'For crushes, anniversaries and everything that makes your chest do the thing. Handle with care.',
    hexcodes: [
      '1F48C',
      '2764',
      '1F495',
      '1F970',
      '1F60D',
      '1F618',
      '1F339',
      '1F498',
      '1F49D',
      '1F492',
      '1F48D',
      '1F9F8',
      '1F36B',
      '1F496',
    ],
  },
  {
    slug: 'game-night',
    title: 'Game Night 🎲',
    blurb:
      'Friendly competition, questionable alliances, at least one flipped board. May the best thumb win.',
    hexcodes: [
      '1F3B2',
      '1F3AE',
      '265F',
      '1F0CF',
      '1F9E9',
      '1F3AF',
      '1F3B3',
      '1F579',
      '1F3C6',
      '1F947',
      '1F4A5',
      '1F605',
      '1F60F',
      '1F91D',
    ],
  },
  {
    slug: 'spooky-season',
    title: 'Spooky Season 🎃',
    blurb:
      'Pumpkins, phantoms and a perfectly reasonable amount of screaming. The veil is thin, the vibes are thick.',
    hexcodes: [
      '1F383',
      '1F47B',
      '1F9DB',
      '1F577',
      '1F578',
      '1F987',
      '1F480',
      '26B0',
      '1F56F',
      '1F315',
      '1F9D9',
      '1F631',
      '1F408-200D-2B1B',
      '1F342',
    ],
  },
  {
    slug: 'winter-warmers',
    title: 'Winter Warmers ☕',
    blurb: 'Cold outside, toasty in here. Stack these next to a radiator and feel your toes again.',
    hexcodes: [
      '2615',
      '1F9E3',
      '1F9E4',
      '1F9E5',
      '2744',
      '26C4',
      '1F384',
      '1F525',
      '1F372',
      '1F36B',
      '1F976',
      '1F3C2',
      '1F6F7',
      '1F98C',
    ],
  },
  {
    slug: 'sea-and-sunshine',
    title: 'Sea & Sunshine 🌊',
    blurb:
      'Salt in the air, sand in everything. Bottle the summer and send it to someone who needs it.',
    hexcodes: [
      '1F30A',
      '2600',
      '1F3D6',
      '1F41A',
      '1F980',
      '1F42C',
      '1F9DC',
      '26F5',
      '1F3C4',
      '1F366',
      '1F576',
      '1F45F',
      '1FA74',
      '1F3DD',
    ],
  },
  {
    slug: 'study-sesh',
    title: 'Study Sesh 📚',
    blurb:
      'Caffeine, focus and the gentle panic of a deadline. You absolutely have time for one more chapter.',
    hexcodes: [
      '1F4DA',
      '1F4D6',
      '1F4DD',
      '270F',
      '1F4BB',
      '2615',
      '1F9E0',
      '1F913',
      '1F4A1',
      '23F0',
      '1F393',
      '1F9EE',
      '1F4C8',
      '1F62B',
    ],
  },
  {
    slug: 'big-mood-energy',
    title: 'Big Mood Energy 😤',
    blurb:
      'For days when one emoji has to carry the whole paragraph. Maximum feeling, minimum typing.',
    hexcodes: [
      '1F624',
      '1F4AA',
      '1F525',
      '1F60E',
      '1F485',
      '1F9D6',
      '1F3C6',
      '26A1',
      '1F680',
      '1F929',
      '1F4AF',
      '1F977',
      '1F911',
      '1F98D',
    ],
  },
  {
    slug: 'irish-weather',
    title: 'Irish Weather ☘️🌧️',
    blurb:
      'Forty shades of rain, four seasons before lunch. Pack a brolly, a jumper and unshakeable optimism.',
    hexcodes: [
      '2618',
      '1F327',
      '1F326',
      '2614',
      '1F32C',
      '1F308',
      '26C5',
      '1F301',
      '1F9E5',
      '2615',
      '1F40C',
      '1F341',
      '1F30A',
      '1F1EE-1F1EA',
    ],
  },
];

/** A collection's title and text in the page's language, without the emoji. */
export function collectionText(c: Collection, locale: Locale): { title: string; blurb: string } {
  return locale === 'ga'
    ? COLLECTIONS_GA[c.slug]
    : { title: c.title.replace(/\s*\p{Extended_Pictographic}.*$/u, ''), blurb: c.blurb };
}
