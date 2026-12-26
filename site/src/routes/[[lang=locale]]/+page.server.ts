import { loadEmojiModel } from '$lib/data/load-emoji';
import { localeFromParam } from '$lib/i18n/messages';
import type { PageServerLoad } from './$types';

// Browsable categories exclude component, extras-openmoji, extras-unicode
const EXCLUDED_HOME_GROUPS = new Set(['component', 'extras-openmoji', 'extras-unicode']);

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();

  const browsableCategories = model.categories
    .filter((cat) => !EXCLUDED_HOME_GROUPS.has(cat.key))
    .map((cat) => {
      const allNonVariant = cat.subgroups.flatMap((sg) => sg.emojis).filter((e) => !e.isVariant);
      const preview = allNonVariant[0];

      return {
        key: cat.key,
        title: cat.title,
        description: cat.description,
        route: locale === 'ga' ? `/ga/${cat.key}/` : cat.route,
        previewEmoji: preview
          ? {
              annotation: preview.annotation,
              emoji: preview.emoji,
              assetHex: preview.assetHex,
              useLocalAsset: preview.useLocalAsset,
            }
          : null,
        totalCount: allNonVariant.length,
      };
    });

  return {
    browsableCategories,
    bodyClass: 'page-home',
    locale,
    altPath: locale === 'ga' ? '/' : '/ga/',
    alternates: { en: '/', ga: '/ga/' },
  };
};
