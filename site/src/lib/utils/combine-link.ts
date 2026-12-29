/**
 * A row of emoji as a link: /combine/#1f389.1f973. It goes after the "#", the
 * part of an address no server is sent, and app.html takes it away before
 * anything else on the page can read it.
 */
const MOST = 50;

/** A picture, a flag or a keycap; never plain letters or digits. */
const isEmoji = (text: string) =>
  /^[\p{S}\p{P}\p{Emoji}\p{Emoji_Component}\p{Extended_Pictographic}]{1,16}$/u.test(text) &&
  !/^[\d#*\p{P}]+$/u.test(text.replace(/\u20e3/g, '©'));

const toHex = (emoji: string) => [...emoji].map((c) => c.codePointAt(0)!.toString(16)).join('-');

/** The emoji of a ready-made combination; none if there is anything else in it. */
export function emojiRow(text: string): string[] {
  if (!('Segmenter' in Intl)) return [];
  const parts = [...new Intl.Segmenter().segment(text)].map((s) => s.segment);
  const drawn = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u;
  return parts.length > 1 && parts.every((p) => isEmoji(p) && drawn.test(p)) ? parts : [];
}

export function combineLink(items: string[], locale: 'en' | 'ga'): string {
  const page = `https://emoj.ie${locale === 'ga' ? '/ga' : ''}/combine/`;
  return items.length ? `${page}#${items.map(toHex).join('.')}` : page;
}

/** What a link holds. Anything that is not an emoji is left out. */
export function readCombineLink(hash: string): string[] {
  const code = hash.replace(/^#/, '');
  if (!/^[0-9a-f]+([.-][0-9a-f]+)*$/i.test(code)) return [];
  return code
    .split('.')
    .slice(0, MOST)
    .map((one) =>
      one
        .split('-')
        .map((hex) => parseInt(hex, 16))
        .map((n) => (n <= 0x10ffff ? String.fromCodePoint(n) : ' '))
        .join('')
    )
    .filter(isEmoji);
}
