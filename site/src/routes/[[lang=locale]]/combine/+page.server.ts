import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { CATEGORIES, PICKS, POPULAR, findByGlyph, splitEmoji } from '#lib/data/popular';
import { localeFromParam } from '#lib/i18n/messages';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => [{ lang: undefined }, { lang: 'ga' as const }];

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const { emojiEntries } = await loadEmojiModel();
  const base = emojiEntries.filter((e) => !e.isVariant);
  const tiles = (glyphs: string[]) =>
    glyphs.map((glyph) => toTile(findByGlyph(base, glyph)!, locale));

  return {
    locale,
    popular: tiles(POPULAR),
    walls: CATEGORIES.map((key) => ({
      key,
      count: base.filter((e) => e.group === key).length,
      items: tiles(splitEmoji(PICKS[key])),
    })),
    altPath: locale === 'ga' ? '/combine/' : '/ga/combine/',
    alternates: { en: '/combine/', ga: '/ga/combine/' },
    bodyClass: 'page-combine',
  };
};
