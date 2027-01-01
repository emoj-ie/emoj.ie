/**
 * The cards that lead between pages of one kind. Built in each page's server
 * load, so the lists behind them stay out of the scripts.
 */
import { t, type Locale } from '../i18n/messages';
import { COLOURS } from './colours';
import { MEANING_SETS } from './meaning-sets';
import { MESSAGE_THEMES } from './messages';

export interface Card {
  href: string;
  title: string;
  glyphs: string[];
  /** The category whose colour it takes; dark without one. */
  world?: string;
}

const root = (locale: Locale) => (locale === 'ga' ? '/ga' : '');

/** The six lists of meanings, or the five others and the way back. */
export function meaningCards(locale: Locale, except = ''): Card[] {
  const all = [
    ...MEANING_SETS.map((s) => ({
      slug: s.slug,
      href: `${root(locale)}/emoji-meanings/${s.slug}/`,
      title: s[locale].title,
      glyphs: s.preview.split(' '),
      world: s.world,
    })),
    {
      slug: 'hearts',
      href: `${root(locale)}/heart-emoji-meanings/`,
      title: t(locale, 'heartMeanings'),
      glyphs: ['❤️', '💛', '💚', '💙'],
      world: 'home',
    },
  ];
  const cards: Card[] = all
    .filter((s) => s.slug !== except)
    .map(({ href, title, glyphs, world }) => ({ href, title, glyphs, world }));
  if (except)
    cards.push({
      href: `${root(locale)}/emoji-meanings/`,
      title: t(locale, 'emojiMeanings'),
      glyphs: ['😀', '👍', '🐶', '🍕'],
      world: 'symbols',
    });
  return cards;
}

/** Every theme and five neighbours, so the last row is always full, or the
 * eleven themes that follow this one and the way back. */
export function messageCards(locale: Locale, except = ''): Card[] {
  const index = `${root(locale)}/emoji-messages/`;
  const at = MESSAGE_THEMES.findIndex((m) => m.slug === except);
  const themes =
    at < 0
      ? MESSAGE_THEMES
      : [...MESSAGE_THEMES.slice(at + 1), ...MESSAGE_THEMES.slice(0, at)].slice(0, 11);
  const cards: Card[] = themes.map((m) => ({
    href: `${index}${m.slug}/`,
    title: m[locale],
    glyphs: [m.glyph],
    world: m.world,
  }));
  if (at >= 0)
    cards.push({ href: index, title: t(locale, 'messages'), glyphs: ['💬'], world: 'home' });
  else
    cards.push(
      ...(
        [
          ['emoji-meanings', 'emojiMeanings', '🤔'],
          ['heart-emoji-meanings', 'heartMeanings', '❤️'],
          ['emoji-by-colour', 'byColour', '🎨'],
          ['text-symbols', 'textSymbols', '⭐'],
          ['collections', 'collectionsTitle', '🎁'],
        ] as const
      ).map(([slug, title, glyph]) => ({
        href: `${root(locale)}/${slug}/`,
        title: t(locale, title),
        glyphs: [glyph],
      }))
    );
  return cards;
}

/** The ten colours, and two neighbours so the last row is always full. */
export function colourCards(locale: Locale, on: 'colours' | 'hearts' | 'collections'): Card[] {
  const neighbours = {
    colours: {
      href: '/emoji-by-colour/',
      title: t(locale, 'byColour'),
      glyphs: ['🔴', '🟡', '🟢', '🔵'],
    },
    hearts: {
      href: '/heart-emoji-meanings/',
      title: t(locale, 'heartMeanings'),
      glyphs: ['❤️', '💛', '💚', '💙'],
    },
    collections: {
      href: '/collections/',
      title: t(locale, 'collectionsTitle'),
      glyphs: ['🎁', '🎄', '🎂', '🎓'],
    },
  };
  return [
    ...COLOURS.map((c) => ({
      href: `/emoji-by-colour/${c.slug}/`,
      title: c[locale].title,
      glyphs: c.preview.split(' '),
    })),
    ...Object.entries(neighbours)
      .filter(([key]) => key !== on)
      .map(([, card]) => card),
  ].map((card) => ({ ...card, href: root(locale) + card.href }));
}
