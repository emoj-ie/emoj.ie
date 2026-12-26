import { loadEmojiModel } from '$lib/data/load-emoji';
import { allGaEntries } from '$lib/i18n/ga-slugs';
import { localeFromParam } from '$lib/i18n/messages';
import type { PageServerLoad } from './$types';

// Browsable categories exclude component, extras-openmoji, extras-unicode
const EXCLUDED_HOME_GROUPS = new Set(['component', 'extras-openmoji', 'extras-unicode']);

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();
  const byHexcode = new Map(model.emojiEntries.map((e) => [e.hexcode, e]));

  const browsableCategories = model.categories
    .filter((cat) => !EXCLUDED_HOME_GROUPS.has(cat.key))
    .map((cat) => {
      const allNonVariant = cat.subgroups.flatMap((sg) => sg.emojis).filter((e) => !e.isVariant);
      const preview = allNonVariant[0];

      return {
        key: cat.key,
        title: cat.title,
        description: cat.description,
        route: cat.route,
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

  // GA smoke shelf (issue #22): the handful of Irish pages that exist so
  // far, shown on both home pages so the slice is reachable and crawlable.
  const smokeShelf = allGaEntries()
    .map((g) => {
      const e = byHexcode.get(g.hexcode);
      return e
        ? {
            emoji: e.emoji,
            gaAnnotation: g.annotation,
            gaRoute: `/ga/emoji/${g.slug}/`,
          }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    browsableCategories,
    bodyClass: 'page-home',
    locale,
    altPath: locale === 'ga' ? '/' : '/ga/',
    alternates: { en: '/', ga: '/ga/' },
    smokeShelf,
  };
};
