import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { rendersNatively } from '#lib/data/popular';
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

  // Slice data at build time: only preview emojis per subgroup reach the page.
  const subgroups = category.subgroups.map((sg) => {
    const nonVariant = sg.emojis.filter((e) => !e.isVariant);
    return {
      key: sg.key,
      name: subgroupName(locale, sg.key),
      route: `${prefix}/${category.key}/${sg.key}/`,
      preview: nonVariant.slice(0, 4).map((e) => ({
        annotation: e.annotation,
        emoji: e.emoji,
        assetHex: e.assetHex,
        useLocalAsset: e.useLocalAsset,
        native: rendersNatively(e),
      })),
      totalCount: nonVariant.length,
    };
  });

  const totalCount = subgroups.reduce((sum, sg) => sum + sg.totalCount, 0);

  // Sibling categories for the footer nav (issue #23 internal linking).
  const siblings = model.categories
    .filter((c) => c.key !== category.key && !c.noindex)
    .map((c) => ({
      name: categoryName(locale, c.key),
      route: locale === 'ga' ? `/ga/${c.key}/` : c.route,
    }));

  return {
    locale,
    totalCount,
    siblings,
    altPath: locale === 'ga' ? category.route : `/ga/${category.key}/`,
    alternates: { en: category.route, ga: `/ga/${category.key}/` },
    category: {
      key: category.key,
      title: category.title,
      name: categoryName(locale, category.key),
      route: locale === 'ga' ? `/ga/${category.key}/` : category.route,
      noindex: category.noindex,
      description: category.description,
    },
    subgroups,
    bodyClass: 'page-group',
  };
};
