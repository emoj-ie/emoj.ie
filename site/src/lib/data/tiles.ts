import { slugify } from './slug';

/**
 * One emoji in a grid. A tuple, not an object: thousands of these serialize
 * into the pages, so trailing zeros are dropped and the slug is only sent
 * when it is not simply the slugified name.
 */
export type Tile = [
  emoji: string,
  hexLower: string,
  /** Name in the page's language. */
  name: string,
  slug?: string | 0,
  /** 1: draw our own copy of a picture, because the device may lack this emoji.
   * 2: there is only the picture, so it opens and is never copied. */
  picture?: 0 | 1 | 2,
  /** English name when the page's language is not English. */
  english?: string | 0,
];

export function tileHref(tile: Tile, ga: boolean): string {
  return `${ga ? '/ga' : ''}/emoji/${tile[3] || slugify(tile[2])}/`;
}

/** Emoji 18.0, which OpenMoji has not drawn yet: the emoj.ie picture is used. */
const NOT_IN_OPENMOJI = /^(1faeb|1faf9|1fafa|1facc|1fadd|1f6d9|1fa8b|1fa8c|1fa8d)\b/i;

/** Bunny ears and wrestlers in two skin tones: OpenMoji left them all yellow. */
const UNTONED = /^(1f9d1-1f3f.-200d-(1f430|1faef)|(1f46f|1f93c)-1f3f.$)/i;

const folderOf = (hex: string) =>
  NOT_IN_OPENMOJI.test(hex) ? 'emojie' : UNTONED.test(hex) ? 'noto' : 'base';

/** The picture a page is built with: OpenMoji's, unless it has no good one. */
export const pictureSrc = (hex: string) =>
  `/assets/emoji/${folderOf(hex)}/${hex.toUpperCase()}.svg`;
