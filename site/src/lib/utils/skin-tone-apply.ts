/**
 * Skin tone application (issue #17).
 *
 * The preference is stored by SkinTonePicker as the picked variant's full
 * hexLower (e.g. "1f44d-1f3fd"); only the modifier part is globally
 * meaningful, so extract it on read. Application uses the Unicode
 * Emoji_Modifier_Base property so no per-emoji data is needed: every
 * modifier base in the string gets the tone, existing tones are replaced,
 * non-tonable emoji pass through unchanged.
 */

const TONE_RANGE = /^1f3f[b-f]$/;

/** "1f44d-1f3fd" or "1f3fd" → "1f3fd"; anything without a tone part → "". */
export function toneModifierFrom(stored: string): string {
  for (const part of String(stored || '')
    .toLowerCase()
    .split('-')) {
    if (TONE_RANGE.test(part)) return part;
  }
  return '';
}

/**
 * Whether a skin tone means anything here. Families with children take none:
 * toned family sequences are not in Unicode and fall apart into three people.
 */
export function canTone(emoji: string): boolean {
  return /\p{Emoji_Modifier_Base}/u.test(emoji) && !/\u200D[👦👧🧒]/u.test(emoji);
}

/** Apply a tone modifier (hexLower like "1f3fd") to an emoji string. */
export function applySkinTone(emoji: string, toneHex: string): string {
  const tone = toneModifierFrom(toneHex);
  if (!tone || !canTone(emoji)) return emoji;
  const toneChar = String.fromCodePoint(parseInt(tone, 16));
  let out = '';
  let justToned = false;
  for (const ch of emoji) {
    if (/\p{Emoji_Modifier}/u.test(ch)) continue; // drop any existing tone
    if (ch === '\uFE0F' && justToned) {
      // A modifier replaces VS16 in an RGI sequence (UTS #51): keeping it
      // would put BASE TONE FE0F on the clipboard, which stricter
      // renderers draw as a hand plus a loose tone swatch.
      justToned = false;
      continue;
    }
    out += ch;
    justToned = false;
    if (/\p{Emoji_Modifier_Base}/u.test(ch)) {
      out += toneChar;
      justToned = true;
    }
  }
  // If nothing accepted a tone, return the original untouched.
  return out.includes(toneChar) ? out : emoji;
}
