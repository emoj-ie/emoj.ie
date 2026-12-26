import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '$lib/data/load-emoji';
import { COMPARISONS } from '$lib/data/comparisons';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = async ({ params }) => {
  // EN-only editorial until the fluent-Irish review (#76).
  if (params.lang) {
    error(404, 'Not available as Gaeilge yet');
  }
  const model = await loadEmojiModel();
  const bySlug = new Map(model.emojiEntries.map((e) => [e.slug, e]));
  return {
    comparisons: COMPARISONS.map((c) => ({
      slug: c.slug,
      title: c.title,
      aEmoji: bySlug.get(c.aSlug)?.emoji ?? '',
      bEmoji: bySlug.get(c.bSlug)?.emoji ?? '',
    })),
    bodyClass: 'page-category',
  };
};
