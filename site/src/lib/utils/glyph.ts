/**
 * The character behind a stored hex key. Keys for a single character leave
 * off the variation selector, and without it ☘️ prints as ☘; keys for
 * joined sequences already carry every one they need.
 */
export function glyphFromHex(hex: string): string {
  const points = hex.split('-').map((part) => parseInt(part, 16));
  const text = String.fromCodePoint(...points);
  const plain = points.length === 1 && !/\p{Emoji_Presentation}/u.test(text);
  return plain && /\p{Emoji}/u.test(text) ? `${text}\ufe0f` : text;
}
