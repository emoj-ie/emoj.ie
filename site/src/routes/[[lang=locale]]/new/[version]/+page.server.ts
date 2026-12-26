import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '$lib/data/load-emoji';
import { versionSlug, versionFromSlug } from '$lib/data/version-info';
import type { EntryGenerator, PageServerLoad } from './$types';

// One page per distinct emoji version in the dataset. Explicit entries:
// nothing links to older versions from crawlable depth-1 pages.
export const entries: EntryGenerator = async () => {
  const model = await loadEmojiModel();
  const versions = new Set<string>();
  for (const e of model.emojiEntries) {
    if (!e.isVariant && e.emojiVersion) versions.add(e.emojiVersion);
  }
  return [...versions].map((version) => ({ version: versionSlug(version) }));
};

export const load: PageServerLoad = async ({ params }) => {
  // GA pages for this route arrive with issue #24.
  if (params.lang) {
    error(404, 'Not available as Gaeilge yet');
  }
  const version = versionFromSlug(params.version);
  if (!version) {
    error(404, 'Not a version page');
  }

  const model = await loadEmojiModel();
  const emojis = model.emojiEntries.filter((e) => !e.isVariant && e.emojiVersion === version);
  if (emojis.length === 0) {
    error(404, 'Unknown emoji version');
  }

  return {
    version,
    gridEmojis: emojis.map((e) => ({
      annotation: e.annotation,
      emoji: e.emoji,
      hexLower: e.hexLower,
      assetHex: e.assetHex,
      detailRoute: e.detailRoute,
      useLocalAsset: e.useLocalAsset,
    })),
    bodyClass: 'page-category',
  };
};
