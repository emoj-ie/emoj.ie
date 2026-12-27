import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { rendersNatively } from '#lib/data/popular';
import { localeFromParam } from '#lib/i18n/messages';
import { gaEntryForHex } from '#lib/i18n/ga-slugs';
import type { EntryGenerator, PageServerLoad } from './$types';

// Explicit entries: subgroup pages under component/extras-* are not
// crawl-reachable from the home page.
export const entries: EntryGenerator = async () => {
  const model = await loadEmojiModel();
  const params: { lang?: 'ga'; category: string; subgroup: string }[] = [];
  for (const category of model.categories) {
    for (const sg of category.subgroups) {
      params.push({ lang: undefined, category: category.key, subgroup: sg.key });
      params.push({ lang: 'ga', category: category.key, subgroup: sg.key });
    }
  }
  return params;
};

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();
  const category = model.categories.find((c) => c.key === params.category);
  const sg = category?.subgroups.find((s) => s.key === params.subgroup);

  if (!category || !sg) {
    error(404, 'Subgroup not found');
  }

  // Pass only non-variant emojis for this subgroup, only needed fields.
  const gridEmojis = sg.emojis
    .filter((e) => !e.isVariant)
    .map((e) => {
      const ga = locale === 'ga' ? gaEntryForHex(e.hexcode) : null;
      return {
        annotation: ga?.annotation ?? e.annotation,
        emoji: e.emoji,
        hexLower: e.hexLower,
        assetHex: e.assetHex,
        detailRoute: ga ? `/ga/emoji/${ga.slug}/` : e.detailRoute,
        useLocalAsset: e.useLocalAsset,
        native: rendersNatively(e),
      };
    });

  const prefix = locale === 'ga' ? '/ga' : '';
  return {
    locale,
    altPath: `${locale === 'ga' ? '' : '/ga'}/${category.key}/${sg.key}/`,
    alternates: {
      en: `/${category.key}/${sg.key}/`,
      ga: `/ga/${category.key}/${sg.key}/`,
    },
    subgroup: {
      key: sg.key,
      route: `${prefix}/${category.key}/${sg.key}/`,
      noindex: sg.noindex,
      description: sg.description,
    },
    parentCategory: {
      key: category.key,
      route: locale === 'ga' ? `/ga/${category.key}/` : category.route,
    },
    gridEmojis,
    bodyClass: 'page-subgroup',
  };
};
