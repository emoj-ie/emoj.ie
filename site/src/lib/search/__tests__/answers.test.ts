import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { filterAndRankEntries, leadingEntries, type SearchEntry } from '../engine';
import { ANSWERS } from '../answers';
import { MEANINGS } from '../../data/meanings';
import type { SearchIndexFile } from '../build-index';

const read = (name: string) =>
  JSON.parse(readFileSync(resolve(__dirname, '../../data/generated', name), 'utf8'));
const toEntries = (index: SearchIndexFile) =>
  index.rows.map(([slug, emoji, annotation, tags, group, hexcode, subgroup]): SearchEntry => ({
    slug,
    emoji,
    annotation,
    tags,
    hexcode,
    hexLower: hexcode.toLowerCase(),
    group: index.groups[group],
    subgroup: index.subgroups[subgroup],
  }));
const entries = toEntries(read('search-index.json'));
const irish = toEntries(read('search-index.ga.json'));
const bare = (s: unknown) => String(s).replace(/\uFE0F/g, '');
const known = new Set(entries.map((e) => bare(e.emoji)));
const top = (query: string) => {
  const [first] = filterAndRankEntries(entries, query, ANSWERS);
  return bare(first?.emoji ?? '');
};

describe('written-down answers', () => {
  it('only name emoji that have a page', () => {
    const missing = Object.values(ANSWERS)
      .flat()
      .filter((e) => !known.has(bare(e)));
    expect([...new Set(missing)]).toEqual([]);
    expect(Object.keys(MEANINGS).filter((e) => !known.has(bare(e)))).toEqual([]);
  });

  it.each([
    ['lol', '😂'],
    ['WTF', '🤨'],
    ['gaa', '🏑'],
    ['x', '❌'],
    ['100', '💯'],
    ['coffee', '☕'],
    ["St Patrick's Day", '☘'],
    ['football', '⚽'],
    ['Ireland', '🇮🇪'],
    ['love', '❤'],
  ])('%s leads with %s', (query, emoji) => expect(top(query)).toBe(emoji));

  it.each([
    ['🇮🇪', '🇮🇪'],
    ['❤️', '❤'],
    ['❤', '❤'],
    ['👍🏽', '👍'],
    ['👩🏽‍💻', '👩‍💻'],
    ['🏃🏽‍♀️', '🏃'],
    ['1️⃣', '1⃣'],
    ['🏳️‍🌈', '🏳‍🌈'],
    ['what does 💀 mean', '💀'],
    ['happy new year everyone', '🎆'],
    ['🫱🏻‍🫲🏽', '🤝'],
    ['wtf?', '🤨'],
    ['lol!!!', '😂'],
    ["What's a good luck emoji?", '🤞'],
    [':)', '🙂'],
    [':-D', '😄'],
    ['<3', '❤'],
  ])('a search for %s finds %s', (query, emoji) => expect(top(query)).toBe(emoji));

  it('finds something to copy for every emoji there is, pasted in either language', () => {
    const all: { emoji: string; group: string }[] = read('emoji.json');
    const pasted = all.filter((e) => !e.group.startsWith('extras-') && e.group !== 'component');
    expect(pasted.length).toBeGreaterThan(3000);
    for (const rows of [entries, irish]) {
      const failed = pasted.filter(({ emoji }) => {
        const wanted = leadingEntries(rows, emoji);
        return wanted.length !== 1 || wanted[0].group === 'extras-openmoji';
      });
      expect(failed.map((e) => e.emoji)).toEqual([]);
    }
  });

  it('finds each of several pasted emoji', () => {
    const found = filterAndRankEntries(entries, '🇮🇪🇫🇷').map((e) => e.emoji);
    expect(found.slice(0, 2)).toEqual(['🇮🇪', '🇫🇷']);
  });

  it('still lists everything else that matches, once each', () => {
    const plain = filterAndRankEntries(entries, 'love');
    const led = filterAndRankEntries(entries, 'love', ANSWERS);
    expect(new Set(led).size).toBe(led.length);
    expect(plain.every((e) => led.includes(e))).toBe(true);
  });

  it('is not fooled by words every object knows', () => {
    expect(() => filterAndRankEntries(entries, 'constructor', ANSWERS)).not.toThrow();
  });

  it('never leads with a picture that cannot be copied when an emoji matches', () => {
    for (const query of ['coffee', 'flag', 'home', 'warning', 'plus', 'england'])
      expect(filterAndRankEntries(entries, query)[0].group, query).not.toBe('extras-openmoji');
  });
});

describe('written meanings', () => {
  it('fit a search result and read as sentences', () => {
    for (const [emoji, text] of Object.entries(MEANINGS)) {
      expect(text.length, emoji).toBeLessThanOrEqual(215);
      expect(text, emoji).toMatch(/^[A-Z“].*[.!?”]$/su);
    }
  });
});
