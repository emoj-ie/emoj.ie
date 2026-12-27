import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { versionSlug, VERSION_YEARS } from '#lib/data/version-info';
import { localeFromParam } from '#lib/i18n/messages';

export async function load({ params }: { params: { lang?: string } }) {
  const locale = localeFromParam(params.lang);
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
      preview: entries.slice(0, 4).map((e) => toTile(e, locale)),
    }));

  return {
    versions,
    bodyClass: 'page-category',
    locale,
    altPath: locale === 'ga' ? '/new/' : '/ga/new/',
    alternates: { en: '/new/', ga: '/ga/new/' },
  };
}
