import { describe, expect, it } from 'vitest';
import { loadEmojiModel } from '../../data/load-emoji';
import { combineLink, readCombineLink } from '../combine-link';

const hashOf = (items: string[]) => new URL(combineLink(items, 'en')).hash;

describe('combine links', () => {
  it('bring back what was put in, in order', () => {
    const items = ['🎉', '👩‍💻', '🇮🇪', '👍🏽', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', '5️⃣', '❤️', '🎉'];
    expect(combineLink(['🎉', '🥳'], 'ga')).toBe('https://emoj.ie/ga/combine/#1f389.1f973');
    expect(readCombineLink(hashOf(items))).toEqual(items);
  });

  it('work for every emoji that can be tapped', async () => {
    const { emojiEntries } = await loadEmojiModel();
    const all = emojiEntries
      .filter((e) => !['component', 'extras-openmoji', 'extras-unicode'].includes(e.group))
      .map((e) => e.emoji);
    expect(all.filter((e) => readCombineLink(hashOf([e]))[0] !== e)).toEqual([]);
  });

  it.each([
    ['', []],
    ['#', []],
    ['#set-lang', []],
    // "hi", "0", a tag, a space, nonsense
    [hashOf(['hi', '0', '<b>', ' ']), []],
    ['#1f389.68-69', ['🎉']],
    ['#ffffffff', []],
    ['#d800', []],
  ])('%s holds %j', (hash, items) => {
    expect(readCombineLink(hash)).toEqual(items);
  });

  it('stop at fifty', () => {
    expect(readCombineLink(hashOf(Array(80).fill('🎉')))).toHaveLength(50);
  });
});
