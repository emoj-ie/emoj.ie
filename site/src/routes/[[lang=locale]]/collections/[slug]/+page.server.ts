import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { localeFromParam } from '#lib/i18n/messages';
import { COLLECTIONS, collectionText } from '#lib/discovery/collections';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = async () =>
  COLLECTIONS.flatMap((c) => [{ slug: c.slug }, { lang: 'ga', slug: c.slug }]);

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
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
    .map((e) => toTile(e, locale));

  // The next two dozen, so each page leads on to different ones.
  const at = COLLECTIONS.indexOf(collection);
  const more = [...COLLECTIONS, ...COLLECTIONS].slice(at + 1, at + 25).map((c) => ({
    slug: c.slug,
    title: collectionText(c, locale).title,
    glyphs: c.hexcodes.slice(0, 4).map((h) => (byHex.get(h) ?? byStripped.get(h))?.emoji ?? ''),
  }));

  return {
    more,
    slug: collection.slug,
    ...collectionText(collection, locale),
    items,
    siblings: COLLECTIONS.map((c) => ({
      href: `${locale === 'ga' ? '/ga' : ''}/collections/${c.slug}/`,
      glyph: (byHex.get(c.hexcodes[0]) ?? byStripped.get(c.hexcodes[0]))?.emoji ?? '',
      name: collectionText(c, locale).title,
    })),
    locale,
    altPath:
      locale === 'ga' ? `/collections/${collection.slug}/` : `/ga/collections/${collection.slug}/`,
    alternates: {
      en: `/collections/${collection.slug}/`,
      ga: `/ga/collections/${collection.slug}/`,
    },
    bodyClass: 'page-category',
  };
};
