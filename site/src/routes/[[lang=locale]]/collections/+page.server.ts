import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '$lib/data/load-emoji';
import { COLLECTIONS } from '$lib/discovery/collections';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = async ({ params }) => {
  // GA pages for this route arrive with issue #24.
  if (params.lang) {
    error(404, 'Not available as Gaeilge yet');
  }
  const model = await loadEmojiModel();
  const byHex = new Map(model.emojiEntries.map((e) => [e.hexcode, e]));
  const byStripped = new Map(model.emojiEntries.map((e) => [e.hexcode.replace(/-FE0F/g, ''), e]));

  return {
    collections: COLLECTIONS.map((c) => ({
      slug: c.slug,
      title: c.title,
      blurb: c.blurb,
      count: c.hexcodes.length,
      preview: c.hexcodes.slice(0, 4).map((hex) => {
        const e = byHex.get(hex) ?? byStripped.get(hex);
        return e ? { emoji: e.emoji, annotation: e.annotation } : { emoji: '', annotation: '' };
      }),
    })),
    bodyClass: 'page-category',
  };
};
