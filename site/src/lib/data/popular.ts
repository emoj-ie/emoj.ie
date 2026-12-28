import type { EmojiEntry } from './types';

/**
 * The home page's tap-to-copy grid: hand-picked everyday emoji, most
 * reached-for first. 60 and a heading fill whole rows at the common column
 * counts (7 and 8 on phones, 16 on desktop).
 */
export const POPULAR = [
  ...['😂', '❤️', '🤣', '👍', '😭', '🙏', '😘', '🥰', '😍', '😊', '🎉', '😁'],
  ...['🔥', '🥺', '😅', '💕', '🤦', '🤷', '☘️', '😉', '🤔', '👏', '🙂', '😳'],
  ...['🥳', '😎', '👌', '💜', '😔', '💪', '✨', '💖', '👀', '😋', '😏', '👉'],
  ...['💯', '🌹', '🎂', '💙', '😡', '🙈', '🤞', '🤗', '🙄', '🙌', '✅', '😴'],
  ...['😢', '😆', '🤩', '🙃', '😇', '🤪', '🖤', '🤍', '💔', '🫶', '🌸', '⭐'],
];

/** Home category tiles, most-used first, each with one recognisable glyph. */
export const CATEGORY_GLYPHS: Record<string, string> = {
  'smileys-emotion': '😀',
  'people-body': '👋',
  'animals-nature': '🦊',
  'food-drink': '🍕',
  'travel-places': '🚀',
  activities: '⚽',
  objects: '💡',
  symbols: '💠',
  flags: '🏁',
};

/** The nine categories, in the order every list on the site uses. */
export const CATEGORIES = Object.keys(CATEGORY_GLYPHS);

/** What each category shows on the home page: a spread, not the first 24. */
export const PICKS: Record<string, string> = {
  'smileys-emotion': '😀😃😄😆🤣😇😜🤪🤩🥹😢😱😤🤬🤯🥱🤢🥵🥶🫠🫡👻💀💩',
  'people-body': '👋✌️🤝👊🙋💁💃🕺🤘🫶👶👵👨‍👩‍👧‍👦👯🏃🧘🏄🧜🧙🎅👮🧑‍🍳👁️👄',
  'animals-nature': '🐶🐱🦊🐻🐼🦁🐮🐷🐸🐵🐔🐧🦉🦄🐝🦋🐢🐙🐬🌻🌸🌵🍁🍀',
  'food-drink': '🍎🍌🍓🍉🥑🥕🍞🧀🍔🍟🍕🌮🍣🍜🍳🥔🍰🍫🍪🍦☕🍺🍷🥂',
  'travel-places': '✈️🚀🚗🚌🚲🚂🚢🏠🏰🏖️⛰️🗽🎡🌍🌙☀️⭐🌈☁️🌧️⛄⚡🌊⏰',
  activities: '⚽🏀🏈🎾🏐🏉🥊🏑⛳🎣🎯🎳🎮🎲🧩🎨🎭🎈🎁🎃🎄🏆🥇🎫',
  objects: '💡📱💻📷🎧🎸🎤🎬📚✏️📌✂️🔑🔒💰💳✉️📦🛒👗👟💍🔨🛁',
  symbols: '✔️❌❓❗⚠️🚫♻️☮️☯️♾️➕➡️⬅️🔁▶️⏸️🔴🟢🔵🟡🆗🆘🔟®️',
  flags: '🇮🇪🇬🇧🏴󠁧󠁢󠁥󠁮󠁧󠁿🏴󠁧󠁢󠁳󠁣󠁴󠁿🏴󠁧󠁢󠁷󠁬󠁳󠁿🇪🇺🇫🇷🇩🇪🇪🇸🇮🇹🇵🇹🇳🇱🇵🇱🇺🇦🇺🇸🇨🇦🇧🇷🇦🇷🇦🇺🇳🇿🇮🇳🇯🇵🏳️‍🌈🏁',
};

/** One string of emoji into its graphemes. */
export const splitEmoji = (s: string) =>
  [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);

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
