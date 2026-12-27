import type { EmojiEntry } from './types';

/**
 * The home page's tap-to-copy grid: hand-picked everyday emoji, most
 * reached-for first. 48 fills whole rows at the common column counts
 * (6 on phones, 16 on desktop).
 */
export const POPULAR = [
  ...['😂', '❤️', '🤣', '👍', '😭', '🙏', '😘', '🥰', '😍', '😊', '🎉', '😁'],
  ...['🔥', '🥺', '😅', '💕', '🤦', '🤷', '☘️', '😉', '🤔', '👏', '🙂', '😳'],
  ...['🥳', '😎', '👌', '💜', '😔', '💪', '✨', '💖', '👀', '😋', '😏', '👉'],
  ...['💯', '🌹', '🎂', '💙', '😡', '🙈', '🤞', '🤗', '🙄', '🙌', '✅', '😴'],
];

/** Home category tiles, most-used first, each with one recognisable glyph. */
export const CATEGORY_GLYPHS: Record<string, string> = {
  'smileys-emotion': '😀',
  'people-body': '👋',
  'animals-nature': '🦊',
  'food-drink': '🍕',
  'travel-places': '✈️',
  activities: '⚽',
  objects: '💡',
  symbols: '💠',
  flags: '🏁',
};

/**
 * Whether to draw an emoji with the visitor's own emoji font — what they
 * will actually paste, and no image request. False for what device fonts
 * may lack: country flags (Windows has none), anything newer than Emoji
 * 15.0, and the OpenMoji-only extras. Those keep the OpenMoji artwork.
 */
export function rendersNatively(e: Pick<EmojiEntry, 'group' | 'emojiVersion'>): boolean {
  return e.group !== 'flags' && !!e.emojiVersion && parseFloat(e.emojiVersion) <= 15;
}

const bare = (s: string) => s.replace(/\uFE0F/g, '');

/** Base entry for a glyph, whichever way the dataset spells its VS16. */
export function findByGlyph(entries: EmojiEntry[], glyph: string): EmojiEntry | undefined {
  return entries.find((e) => !e.isVariant && e.emojiVersion && bare(e.emoji) === bare(glyph));
}
