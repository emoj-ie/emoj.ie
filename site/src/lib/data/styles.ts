/** The emoji styles on an emoji's page, in the order they are shown. */
export const STYLES = {
  emojie: { name: 'emoj.ie', dir: 'emojie' },
  openmoji: { name: 'OpenMoji', dir: 'base' },
  twemoji: { name: 'Twemoji', dir: 'twemoji' },
  fluent: { name: 'Fluent', dir: 'fluent' },
  'fluent-flat': { name: 'Fluent flat', dir: 'fluent-flat' },
  noto: { name: 'Noto', dir: 'noto' },
  emojitwo: { name: 'EmojiTwo', dir: 'emojitwo' },
} as const;

export type StyleKey = keyof typeof STYLES;

export const styleSrc = (style: StyleKey, hexLower: string) =>
  `/assets/emoji/${STYLES[style].dir}/${hexLower.toUpperCase()}.svg`;
