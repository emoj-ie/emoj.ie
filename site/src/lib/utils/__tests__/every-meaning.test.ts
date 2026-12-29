import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FLAGS } from '../../data/flag-meanings';
import { describeEmoji, flagLetters } from '../meaning';

const emoji: {
  emoji: string;
  annotation: string;
  emojiVersion: string;
  group: string;
  subgroup: string;
  isVariant: boolean;
}[] = JSON.parse(
  readFileSync(resolve(__dirname, '../../data/generated/emoji.json'), 'utf8')
).filter(
  (e: { isVariant: boolean; group: string }) => !e.isVariant && !e.group.startsWith('extras-')
);
const say = (glyph: string) => {
  const found = emoji.find((e) => e.emoji === glyph)!;
  return describeEmoji({ ...found, cldrKeywords: [], tags: [] });
};

const isEmoji = (s: string) => /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u.test(s);

describe('every emoji with a page', () => {
  it('says what it means, never the sentence built from keywords', () => {
    const filler = emoji.filter((e) =>
      /one of the .* group|when words alone|no pole required|Copy it to show/.test(say(e.emoji))
    );
    expect(emoji.length).toBeGreaterThan(1800);
    expect(filler.map((e) => `${e.emoji} ${e.annotation}`)).toEqual([]);
  });

  it('reads as finished sentences', () => {
    for (const e of emoji) {
      const text = say(e.emoji);
      expect(text, e.emoji).toMatch(/^[A-Z“].*[.!?”]$/su);
      expect(text, e.emoji).not.toMatch(/undefined|\s\s|\bA [aei]/);
      expect(text.length, e.emoji).toBeLessThanOrEqual(215);
    }
  });

  it('describes each flag in its own words, and no flag that does not exist', () => {
    const flags = emoji.filter((e) => /^\p{Regional_Indicator}{2}$/u.test(e.emoji));
    const letters = flags.map((e) => flagLetters(e.emoji));
    expect(Object.keys(FLAGS).filter((key) => !letters.includes(key))).toEqual([]);
    // Ireland's is with the hand-written meanings.
    expect(letters.filter((key) => !FLAGS[key])).toEqual(['IE']);
    expect(new Set(Object.values(FLAGS)).size).toBe(Object.keys(FLAGS).length);
  });

  it('says more than the name', () => {
    const bare = emoji.filter((e) => say(e.emoji).length < 36);
    expect(bare.map((e) => `${e.emoji} ${say(e.emoji)}`)).toEqual([]);
  });

  it('knows an emoji when a meaning mentions one', () => {
    expect(['🦊', '🇮🇪', '7️⃣', '#️⃣', '👍🏽', '👩‍🎤'].filter((s) => !isEmoji(s))).toEqual([]);
    expect(['a', '7', '#', '’', ' '].filter(isEmoji)).toEqual([]);
  });

  it('only mentions other emoji that most devices can show', () => {
    const plain = (s: string) => s.replace(/\uFE0F|\p{Emoji_Modifier}/gu, '');
    const known = new Map(emoji.map((e) => [plain(e.emoji), Number(e.emojiVersion)]));
    for (const e of emoji) {
      for (const { segment } of new Intl.Segmenter('en').segment(say(e.emoji))) {
        if (!isEmoji(segment)) continue;
        expect(known.get(plain(segment)) ?? 99, `${segment} in ${e.emoji}`).toBeLessThanOrEqual(15);
      }
    }
  });

  it.each([
    ['🇫🇷', 'The flag of France: blue, white and red'],
    ['🇺🇸', 'The flag of the United States: the Stars'],
    ['🇳🇱', 'The flag of the Netherlands: red'],
    ['🇻🇦', 'The flag of Vatican City: yellow'],
    ['🇫🇰', 'The flag of the Falkland Islands: a blue'],
    ['🇧🇦', 'The flag of Bosnia and Herzegovina: a yellow'],
    ['🇨🇩', 'The flag of the Democratic Republic of the Congo: sky blue'],
    ['🕐️', 'A clock showing one o’clock:'],
    ['🕝️', 'A clock showing two thirty:'],
    ['7️⃣', 'The number 7 in a box'],
    ['👩‍🎤', 'A woman singer: concerts, karaoke'],
    ['🧙‍♂️', 'A man mage: magic'],
    ['🧜‍♀️', 'A mermaid: the sea'],
    ['👨‍👨‍👧‍👦', 'A family: two men, a girl and a boy.'],
    ['🧑‍🧑‍🧒‍🧒', 'A family: two adults and two children.'],
    ['👩‍❤️‍👨', 'A couple in love: a woman and a man.'],
  ])('%s: %s', (glyph, start) => expect(say(glyph).startsWith(start), say(glyph)).toBe(true));
});
