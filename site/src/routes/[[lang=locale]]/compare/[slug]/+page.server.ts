import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '$lib/data/load-emoji';
import { COMPARISONS } from '$lib/data/comparisons';
import { describeEmoji } from '$lib/utils/meaning';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = async () => COMPARISONS.map((c) => ({ slug: c.slug }));

export const load: PageServerLoad = async ({ params }) => {
  // EN-only editorial until the fluent-Irish review (#76).
  if (params.lang) {
    error(404, 'Not available as Gaeilge yet');
  }
  const comparison = COMPARISONS.find((c) => c.slug === params.slug);
  if (!comparison) {
    error(404, 'Unknown comparison');
  }

  const model = await loadEmojiModel();
  const bySlug = new Map(model.emojiEntries.map((e) => [e.slug, e]));

  const side = (slug: string) => {
    const e = bySlug.get(slug);
    if (!e) error(500, `Comparison references unknown emoji slug: ${slug}`);
    return {
      annotation: e.annotation,
      emoji: e.emoji,
      hexLower: e.hexLower,
      assetHex: e.assetHex,
      detailRoute: e.detailRoute,
      useLocalAsset: e.useLocalAsset,
      meaning: describeEmoji({
        annotation: e.annotation,
        group: e.group,
        subgroup: e.subgroup,
        cldrKeywords: e.cldrKeywords,
        tags: e.tags,
      }),
    };
  };

  return {
    slug: comparison.slug,
    title: comparison.title,
    difference: comparison.difference,
    a: side(comparison.aSlug),
    b: side(comparison.bSlug),
    bodyClass: 'page-category',
  };
};
