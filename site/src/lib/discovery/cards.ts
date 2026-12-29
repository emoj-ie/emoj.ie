/**
 * The cards that lead between pages of one kind. Built in each page's server
 * load, so the lists behind them stay out of the scripts.
 */
import { t, type Locale } from '../i18n/messages';
import { MEANING_SETS } from './meaning-sets';
import { MESSAGE_THEMES } from './messages';

export interface Card {
  href: string;
  title: string;
  glyphs: string[];
  world: string;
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

/** The twelve themes, or the eleven others and the way back. */
export function messageCards(locale: Locale, except = ''): Card[] {
  const index = `${root(locale)}/emoji-messages/`;
  const cards: Card[] = MESSAGE_THEMES.filter((m) => m.slug !== except).map((m) => ({
    href: `${index}${m.slug}/`,
    title: m[locale],
    glyphs: [m.glyph],
    world: m.world,
  }));
  if (except)
    cards.push({ href: index, title: t(locale, 'messages'), glyphs: ['💬'], world: 'home' });
  return cards;
}
