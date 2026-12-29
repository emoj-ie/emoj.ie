import { error, redirect } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { CATEGORY_GLYPHS } from '#lib/data/popular';
import { isPictureOnly, orderedSubgroups, subgroupEmoji, toTile } from '#lib/data/make-tiles';
import { subgroupName } from '#lib/i18n/taxonomy';
import { localeFromParam } from '#lib/i18n/messages';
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
  // The old address of the flags of England, Scotland and Wales.
  for (const lang of [undefined, 'ga'] as const)
    params.push({ lang, category: 'flags', subgroup: 'subdivision-flag' });
  return params;
};

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();
  if (params.subgroup === 'subdivision-flag')
    redirect(308, `${locale === 'ga' ? '/ga' : ''}/flags/country-flag/`);
  const category = model.categories.find((c) => c.key === params.category);
  const sg = category?.subgroups.find((s) => s.key === params.subgroup);

  if (!category || !sg) {
    error(404, 'Subgroup not found');
  }

  const items = subgroupEmoji(sg, locale).map((e) => toTile(e, locale));
  const prefix = locale === 'ga' ? '/ga' : '';
  const siblings = orderedSubgroups(category).map((s) => {
    const [first] = subgroupEmoji(s, locale);
    const tile = toTile(first, locale);
    return {
      href: `${prefix}/${category.key}/${s.key}/`,
      glyph: tile[0],
      picture: tile[4] ? tile[1] : '',
      name: subgroupName(locale, s.key),
    };
  });

  // The next few groups along, so a short page still has somewhere to go.
  const ordered = orderedSubgroups(category);
  const at = ordered.findIndex((s) => s.key === sg.key);
  const next = [1, 2, 3]
    .map((step) => ordered[(at + step) % ordered.length])
    .filter((s, i, all) => s.key !== sg.key && all.indexOf(s) === i)
    .map((s) => ({
      name: subgroupName(locale, s.key),
      count: s.emojis.filter((e) => !e.isVariant).length,
      href: `${prefix}/${category.key}/${s.key}/`,
      items: subgroupEmoji(s, locale)
        .slice(0, 24)
        .map((e) => toTile(e, locale)),
    }));

  return {
    locale,
    next,
    siblings,
    world: CATEGORY_GLYPHS[category.key] ? category.key : 'extra',
    pictures: isPictureOnly(category.key),
    altPath: `${locale === 'ga' ? '' : '/ga'}/${category.key}/${sg.key}/`,
    alternates: {
      en: `/${category.key}/${sg.key}/`,
      ga: `/ga/${category.key}/${sg.key}/`,
    },
    subgroup: {
      key: sg.key,
      route: `${prefix}/${category.key}/${sg.key}/`,
      noindex: sg.noindex,
      description: `${subgroupName(locale, sg.key)}: ${items.length} emoji ${
        locale === 'ga' ? 'le cóipeáil le tapáil amháin' : 'to copy with one tap'
      }.${
        isPictureOnly(category.key)
          ? ''
          : ` ${items
              .slice(0, 6)
              .map((tile) => tile[0])
              .join(' ')}`
      }`,
    },
    parentCategory: {
      key: category.key,
      route: locale === 'ga' ? `/ga/${category.key}/` : category.route,
    },
    items,
    bodyClass: 'page-subgroup',
  };
};
