import { loadEmojiModel } from '#lib/data/load-emoji';
import { COMPARISONS } from '#lib/data/comparisons';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = async () => {
  const model = await loadEmojiModel();
  const bySlug = new Map(model.emojiEntries.map((e) => [e.slug, e]));
  return {
    comparisons: COMPARISONS.map((c) => ({
      slug: c.slug,
      title: c.title,
      a: bySlug.get(c.aSlug)?.emoji ?? '',
      b: bySlug.get(c.bSlug)?.emoji ?? '',
      world: bySlug.get(c.aSlug)?.group ?? 'home',
    })),
    bodyClass: 'page-category',
  };
};
