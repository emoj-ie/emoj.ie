import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { rendersNatively } from '#lib/data/popular';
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

  const gridEmojis = collection.hexcodes
    .map((hex) => byHex.get(hex) ?? byStripped.get(hex))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .map((e) => ({
      annotation: e.annotation,
      emoji: e.emoji,
      hexLower: e.hexLower,
      assetHex: e.assetHex,
      detailRoute: e.detailRoute,
      useLocalAsset: e.useLocalAsset,
      native: rendersNatively(e),
    }));

  return {
    slug: collection.slug,
    title: collection.title,
    blurb: collection.blurb,
    gridEmojis,
    bodyClass: 'page-category',
  };
};
