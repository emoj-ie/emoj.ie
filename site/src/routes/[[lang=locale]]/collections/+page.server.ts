import { loadEmojiModel } from '#lib/data/load-emoji';
import { colourCards } from '#lib/discovery/cards';
import { localeFromParam } from '#lib/i18n/messages';
import { COLLECTIONS, collectionText } from '#lib/discovery/collections';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();
  const byHex = new Map(model.emojiEntries.map((e) => [e.hexcode, e]));
  const byStripped = new Map(model.emojiEntries.map((e) => [e.hexcode.replace(/-FE0F/g, ''), e]));

  return {
    collections: COLLECTIONS.map((c) => ({
      slug: c.slug,
      title: collectionText(c, locale).title,
      preview: c.hexcodes.slice(0, 4).map((hex) => {
        const e = byHex.get(hex) ?? byStripped.get(hex);
        return e ? { emoji: e.emoji, annotation: e.annotation } : { emoji: '', annotation: '' };
      }),
    })),
    locale,
    colourCards: colourCards(locale, 'collections'),
    altPath: locale === 'ga' ? '/collections/' : '/ga/collections/',
    alternates: { en: '/collections/', ga: '/ga/collections/' },
    bodyClass: 'page-category',
  };
};
