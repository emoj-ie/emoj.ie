import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { localeFromParam } from '#lib/i18n/messages';
import { gaEntryForHex } from '#lib/i18n/ga-slugs';
import { COMPARISONS, comparisonText } from '#lib/data/comparisons';
import { rendersNatively } from '#lib/data/popular';
import { describeEmoji, describeEmojiGa } from '#lib/utils/meaning';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = async () =>
  COMPARISONS.flatMap((c) => [{ slug: c.slug }, { lang: 'ga', slug: c.slug }]);

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const comparison = COMPARISONS.find((c) => c.slug === params.slug);
  if (!comparison) {
    error(404, 'Unknown comparison');
  }

  const model = await loadEmojiModel();
  const bySlug = new Map(model.emojiEntries.map((e) => [e.slug, e]));

  const side = (slug: string) => {
    const e = bySlug.get(slug);
    if (!e) error(500, `Comparison references unknown emoji slug: ${slug}`);
    const base = {
      emoji: e.emoji,
      annotation: e.annotation,
      group: e.group,
      subgroup: e.subgroup,
      cldrKeywords: e.cldrKeywords,
      tags: e.tags,
    };
    const ga = locale === 'ga' ? gaEntryForHex(e.hexcode) : null;
    return {
      annotation: ga?.annotation ?? e.annotation,
      emoji: e.emoji,
      hexLower: e.hexLower,
      picture: !rendersNatively(e),
      group: e.group,
      detailRoute: ga ? `/ga/emoji/${ga.slug}/` : e.detailRoute,
      meaning: ga
        ? describeEmojiGa({ ...base, gaAnnotation: ga.annotation, gaKeywords: ga.keywords })
        : describeEmoji(base),
    };
  };

  return {
    slug: comparison.slug,
    title: comparisonText(comparison, locale).title,
    difference: comparisonText(comparison, locale).difference,
    a: side(comparison.aSlug),
    b: side(comparison.bSlug),
    locale,
    altPath: locale === 'ga' ? `/compare/${comparison.slug}/` : `/ga/compare/${comparison.slug}/`,
    alternates: { en: `/compare/${comparison.slug}/`, ga: `/ga/compare/${comparison.slug}/` },
    bodyClass: 'page-category',
  };
};
