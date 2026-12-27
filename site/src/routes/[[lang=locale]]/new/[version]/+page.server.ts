import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { rendersNatively } from '#lib/data/popular';
import { versionSlug, versionFromSlug } from '#lib/data/version-info';
import { localeFromParam } from '#lib/i18n/messages';
import { gaEntryForHex } from '#lib/i18n/ga-slugs';
import type { EntryGenerator, PageServerLoad } from './$types';

// One page per distinct emoji version in the dataset. Explicit entries:
// nothing links to older versions from crawlable depth-1 pages.
export const entries: EntryGenerator = async () => {
  const model = await loadEmojiModel();
  const versions = new Set<string>();
  for (const e of model.emojiEntries) {
    if (!e.isVariant && e.emojiVersion) versions.add(e.emojiVersion);
  }
  return [...versions].flatMap((version) => [
    { lang: undefined, version: versionSlug(version) },
    { lang: 'ga' as const, version: versionSlug(version) },
  ]);
};

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const version = versionFromSlug(params.version);
  if (!version) {
    error(404, 'Not a version page');
  }

  const model = await loadEmojiModel();
  const emojis = model.emojiEntries.filter((e) => !e.isVariant && e.emojiVersion === version);
  if (emojis.length === 0) {
    error(404, 'Unknown emoji version');
  }

  const slugPart = `emoji-${version.replace('.', '-')}`;
  return {
    locale,
    altPath: locale === 'ga' ? `/new/${slugPart}/` : `/ga/new/${slugPart}/`,
    alternates: { en: `/new/${slugPart}/`, ga: `/ga/new/${slugPart}/` },
    version,
    gridEmojis: emojis.map((e) => {
      const ga = locale === 'ga' ? gaEntryForHex(e.hexcode) : null;
      return {
        annotation: ga?.annotation ?? e.annotation,
        emoji: e.emoji,
        hexLower: e.hexLower,
        assetHex: e.assetHex,
        detailRoute: ga ? `/ga/emoji/${ga.slug}/` : e.detailRoute,
        useLocalAsset: e.useLocalAsset,
        native: rendersNatively(e),
      };
    }),
    bodyClass: 'page-category',
  };
};
