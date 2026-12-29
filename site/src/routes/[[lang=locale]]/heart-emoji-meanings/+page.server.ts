import { error } from '@sveltejs/kit';
import { loadEmojiModel } from '#lib/data/load-emoji';
import { toTile } from '#lib/data/make-tiles';
import { findByGlyph } from '#lib/data/popular';
import { colourCards, meaningCards } from '#lib/discovery/cards';
import { HEART_COLOURS, HEARTS_GA, OTHER_HEARTS } from '#lib/discovery/hearts';
import { localeFromParam } from '#lib/i18n/messages';
import { describeEmoji } from '#lib/utils/meaning';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const model = await loadEmojiModel();
  const base = model.emojiEntries.filter((e) => !e.isVariant);
  const hearts = (glyphs: string[]) =>
    glyphs.map((glyph) => {
      const entry = findByGlyph(base, glyph);
      if (!entry) error(500, `No entry for ${glyph}`);
      return {
        tile: toTile(entry, locale),
        meaning: locale === 'ga' ? HEARTS_GA[glyph] : describeEmoji(entry),
      };
    });

  return {
    locale,
    colourCards: colourCards(locale, 'hearts'),
    cards: meaningCards(locale, 'hearts'),
    colours: hearts(HEART_COLOURS),
    others: hearts(OTHER_HEARTS),
    altPath: locale === 'ga' ? '/heart-emoji-meanings/' : '/ga/heart-emoji-meanings/',
    alternates: { en: '/heart-emoji-meanings/', ga: '/ga/heart-emoji-meanings/' },
  };
};
