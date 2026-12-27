import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { CATEGORIES, CATEGORY_GLYPHS } from '#lib/data/popular';
import { isPictureOnly, orderedSubgroups, subgroupEmoji, toTile } from '#lib/data/make-tiles';
import { categoryName, subgroupName } from '#lib/i18n/taxonomy';
import { localeFromParam } from '#lib/i18n/messages';
import type { EntryGenerator, PageServerLoad } from './$types';

// Prerender every category, including the ones not linked from the home
// page (component, extras-*): the crawler alone would never find them.
export const entries: EntryGenerator = async () => {
  const model = await loadEmojiModel();
  return model.categories.flatMap((category) => [
    { lang: undefined, category: category.key },
    { lang: 'ga' as const, category: category.key },
  ]);
};

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const prefix = locale === 'ga' ? '/ga' : '';
  const model = await loadEmojiModel();
  const category = model.categories.find((c) => c.key === params.category);

  if (!category) {
    error(404, 'Category not found');
  }

  const subgroups = orderedSubgroups(category).map((sg) => {
    const emoji = subgroupEmoji(sg, locale);
    return {
      key: sg.key,
      name: subgroupName(locale, sg.key),
      route: `${prefix}/${category.key}/${sg.key}/`,
      items: emoji.map((e) => toTile(e, locale)),
    };
  });
  const totalCount = subgroups.reduce((sum, sg) => sum + sg.items.length, 0);

  const counts = Object.fromEntries(
    CATEGORIES.map((key) => [
      key,
      model.emojiEntries.filter((e) => !e.isVariant && e.group === key).length,
    ])
  );

  return {
    locale,
    totalCount,
    counts,
    glyph: CATEGORY_GLYPHS[category.key] ?? '',
    pictures: isPictureOnly(category.key),
    altPath: locale === 'ga' ? category.route : `/ga/${category.key}/`,
    alternates: { en: category.route, ga: `/ga/${category.key}/` },
    category: {
      key: category.key,
      title: categoryName(locale, category.key),
      name: categoryName(locale, category.key),
      route: locale === 'ga' ? `/ga/${category.key}/` : category.route,
      noindex: category.noindex,
      description:
        locale === 'ga'
          ? `${categoryName(locale, category.key)}: ${totalCount} emoji le cóipeáil, i ${subgroups.length} ngrúpa.`
          : category.description,
    },
    subgroups,
    bodyClass: 'page-group',
  };
};
