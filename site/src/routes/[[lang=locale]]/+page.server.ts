import { loadEmojiModel } from '#lib/data/load-emoji';
import { CATEGORIES, PICKS, POPULAR, findByGlyph, splitEmoji } from '#lib/data/popular';
import { toTile } from '#lib/data/make-tiles';
import { COLLECTIONS } from '#lib/discovery/collections';
import { COMPARISONS } from '#lib/data/comparisons';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

const SHOWN_COLLECTIONS = [
  'party-time',
  'irish-weather',
  'cozy-night-in',
  'love-notes',
  'spooky-season',
];
const SHOWN_COMPARISONS = 3;

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();
  const base = model.emojiEntries.filter((e) => !e.isVariant);
  const tiles = (glyphs: string[]) =>
    glyphs.map((glyph) => toTile(findByGlyph(base, glyph)!, locale));

  const byHex = new Map(base.map((e) => [e.hexcode, e]));
  const bySlug = new Map(base.map((e) => [e.slug, e]));

  return {
    counts: Object.fromEntries(
      CATEGORIES.map((key) => [key, base.filter((e) => e.group === key).length])
    ),
    popular: tiles(POPULAR),
    walls: CATEGORIES.map((key) => ({ key, items: tiles(splitEmoji(PICKS[key])) })),
    // Written in English only, so far.
    collections:
      locale === 'ga'
        ? []
        : SHOWN_COLLECTIONS.map((slug) => {
            const c = COLLECTIONS.find((x) => x.slug === slug)!;
            return {
              slug,
              title: c.title.replace(/\s*\p{Extended_Pictographic}.*$/u, ''),
              glyphs: c.hexcodes.slice(0, 4).map((h) => byHex.get(h)?.emoji ?? ''),
            };
          }),
    comparisons:
      locale === 'ga'
        ? []
        : COMPARISONS.slice(0, SHOWN_COMPARISONS).map((c) => ({
            slug: c.slug,
            title: c.title,
            a: bySlug.get(c.aSlug)!.emoji,
            b: bySlug.get(c.bSlug)!.emoji,
            world: bySlug.get(c.aSlug)!.group,
          })),
    totals: { collections: COLLECTIONS.length, comparisons: COMPARISONS.length },
    bodyClass: 'page-home',
    locale,
    altPath: locale === 'ga' ? '/' : '/ga/',
    alternates: { en: '/', ga: '/ga/' },
  };
};
