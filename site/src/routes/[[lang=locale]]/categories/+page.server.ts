import { loadEmojiModel } from '#lib/data/load-emoji';
import { CATEGORIES, CATEGORY_GLYPHS } from '#lib/data/popular';
import { orderedSubgroups, subgroupEmoji, toTile } from '#lib/data/make-tiles';
import { categoryName, subgroupName } from '#lib/i18n/taxonomy';
import { localeFromParam } from '#lib/i18n/messages';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => [{ lang: undefined }, { lang: 'ga' as const }];

const EXTRA_GLYPHS: Record<string, string> = { 'extras-openmoji': '🎨', 'extras-unicode': '🔣' };

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const prefix = locale === 'ga' ? '/ga' : '';
  const model = await loadEmojiModel();

  const categories = [...CATEGORIES, ...Object.keys(EXTRA_GLYPHS)].map((key) => {
    const category = model.categories.find((c) => c.key === key)!;
    const groups = orderedSubgroups(category).map((sg) => {
      const emoji = subgroupEmoji(sg, locale);
      return {
        key: sg.key,
        name: subgroupName(locale, sg.key),
        count: emoji.length,
        samples: emoji.slice(0, 2).map((e) => toTile(e, locale)),
      };
    });
    return {
      key,
      name: categoryName(locale, key),
      href: `${prefix}/${key}/`,
      world: CATEGORY_GLYPHS[key] ? key : 'extra',
      glyph: CATEGORY_GLYPHS[key] ?? EXTRA_GLYPHS[key],
      count: groups.reduce((n, g) => n + g.count, 0),
      groups,
    };
  });

  return {
    locale,
    categories,
    altPath: locale === 'ga' ? '/categories/' : '/ga/categories/',
    alternates: { en: '/categories/', ga: '/ga/categories/' },
    bodyClass: 'page-categories',
  };
};
