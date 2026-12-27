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
  /** 1: draw OpenMoji's picture, because the device may lack this emoji.
   * 2: there is only the picture, so it opens and is never copied. */
  picture?: 0 | 1 | 2,
  /** English name when the page's language is not English. */
  english?: string | 0,
];

export function tileHref(tile: Tile, ga: boolean): string {
  return `${ga ? '/ga' : ''}/emoji/${tile[3] || slugify(tile[2])}/`;
}

export const pictureSrc = (hexLower: string) => `/assets/emoji/base/${hexLower.toUpperCase()}.svg`;
