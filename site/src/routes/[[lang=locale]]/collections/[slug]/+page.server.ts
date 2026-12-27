import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { COLLECTIONS } from '#lib/discovery/collections';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = async () => COLLECTIONS.map((c) => ({ slug: c.slug }));

export const load: PageServerLoad = async ({ params }) => {
  // GA pages for this route arrive with issue #24.
  if (params.lang) {
    error(404, 'Not available as Gaeilge yet');
  }
  const collection = COLLECTIONS.find((c) => c.slug === params.slug);
  if (!collection) {
    error(404, 'Unknown collection');
  }

  const model = await loadEmojiModel();
  const byHex = new Map(model.emojiEntries.map((e) => [e.hexcode, e]));
  const byStripped = new Map(model.emojiEntries.map((e) => [e.hexcode.replace(/-FE0F/g, ''), e]));

  const items = collection.hexcodes
    .map((hex) => byHex.get(hex) ?? byStripped.get(hex))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .map((e) => toTile(e, 'en'));

  return {
    slug: collection.slug,
    title: collection.title,
    blurb: collection.blurb,
    items,
    siblings: COLLECTIONS.map((c) => ({
      href: `/collections/${c.slug}/`,
      glyph: (byHex.get(c.hexcodes[0]) ?? byStripped.get(c.hexcodes[0]))?.emoji ?? '',
      name: c.title.replace(/\s*\p{Extended_Pictographic}.*$/u, ''),
    })),
    bodyClass: 'page-category',
  };
};
