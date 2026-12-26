import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '$lib/data/load-emoji';
import { versionSlug, VERSION_YEARS } from '$lib/data/version-info';

export async function load({ params }: { params: { lang?: string } }) {
  // GA pages for this route arrive with issue #24.
  if (params.lang) {
    error(404, 'Not available as Gaeilge yet');
  }
  const model = await loadEmojiModel();

  const byVersion = new Map<string, typeof model.emojiEntries>();
  for (const entry of model.emojiEntries) {
    if (entry.isVariant || !entry.emojiVersion) continue;
    if (!byVersion.has(entry.emojiVersion)) byVersion.set(entry.emojiVersion, []);
    byVersion.get(entry.emojiVersion)!.push(entry);
  }

  const versions = [...byVersion.entries()]
    .sort((a, b) => parseFloat(b[0]) - parseFloat(a[0]))
    .map(([version, entries]) => ({
      version,
      slug: versionSlug(version),
      year: VERSION_YEARS[version] ?? null,
      count: entries.length,
      preview: entries.slice(0, 8).map((e) => ({
        annotation: e.annotation,
        emoji: e.emoji,
        hexLower: e.hexLower,
        assetHex: e.assetHex,
        detailRoute: e.detailRoute,
        useLocalAsset: e.useLocalAsset,
      })),
    }));

  return { versions, bodyClass: 'page-category' };
}
