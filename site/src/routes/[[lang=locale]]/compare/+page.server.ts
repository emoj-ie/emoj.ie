import { loadEmojiModel } from '#lib/data/load-emoji';
import { localeFromParam } from '#lib/i18n/messages';
import { COMPARISONS, comparisonText } from '#lib/data/comparisons';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();
  const bySlug = new Map(model.emojiEntries.map((e) => [e.slug, e]));
  return {
    comparisons: COMPARISONS.map((c) => ({
      slug: c.slug,
      title: comparisonText(c, locale).title,
      a: bySlug.get(c.aSlug)?.emoji ?? '',
      b: bySlug.get(c.bSlug)?.emoji ?? '',
      world: bySlug.get(c.aSlug)?.group ?? 'home',
    })),
    locale,
    altPath: locale === 'ga' ? '/compare/' : '/ga/compare/',
    alternates: { en: '/compare/', ga: '/ga/compare/' },
    bodyClass: 'page-category',
  };
};
