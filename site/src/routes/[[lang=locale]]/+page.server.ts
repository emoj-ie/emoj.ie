import { loadEmojiModel } from '#lib/data/load-emoji';
import { CATEGORY_GLYPHS, POPULAR, findByGlyph } from '#lib/data/popular';
import { gaEntryForHex } from '#lib/i18n/ga-slugs';
import { categoryName } from '#lib/i18n/taxonomy';
import { localeFromParam } from '#lib/i18n/messages';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();

  const browsableCategories = Object.entries(CATEGORY_GLYPHS).map(([key, glyph]) => ({
    name: categoryName(locale, key),
    glyph,
    route: `${locale === 'ga' ? '/ga' : ''}/${key}/`,
  }));

  const popular = POPULAR.map((glyph): [string, string, string] => {
    const e = findByGlyph(model.emojiEntries, glyph)!;
    const ga = locale === 'ga' ? gaEntryForHex(e.hexcode) : null;
    return [e.emoji, e.hexLower, ga?.annotation ?? e.annotation];
  });

  return {
    browsableCategories,
    popular,
    bodyClass: 'page-home',
    locale,
    altPath: locale === 'ga' ? '/' : '/ga/',
    alternates: { en: '/', ga: '/ga/' },
  };
};
