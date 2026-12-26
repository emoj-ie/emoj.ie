import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { buildSearchIndex, SEARCH_INDEX_VERSION } from '../build-index';
import { buildEntrySearchIndex, filterAndRankEntries, type SearchEntry } from '../engine';

const records = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../data/generated/emoji.json'), 'utf8')
) as Parameters<typeof buildSearchIndex>[0];

describe('buildSearchIndex', () => {
  const index = buildSearchIndex(records);

  it('emits exactly one row per non-variant record', () => {
    const nonVariants = records.filter((r) => !r.isVariant);
    expect(index.rows.length).toBe(nonVariants.length);
    expect(index.version).toBe(SEARCH_INDEX_VERSION);
  });

  it('is deterministic', () => {
    expect(JSON.stringify(buildSearchIndex(records))).toBe(JSON.stringify(index));
  });

  it('dedupes tokens and omits annotation words from the tokens field', () => {
    for (const [, , annotation, tokens] of index.rows.slice(0, 200)) {
      const tokenList = tokens ? tokens.split(' ') : [];
      expect(new Set(tokenList).size).toBe(tokenList.length);
      const annotationWords = new Set(annotation.toLowerCase().split(/[^a-z0-9]+/));
      for (const token of tokenList) {
        expect(annotationWords.has(token)).toBe(false);
      }
    }
  });

  it('references groups through a valid header index', () => {
    for (const row of index.rows) {
      expect(index.groups[row[4]]).toBeTruthy();
    }
  });

  it('carries shortcode tokens (1F600 → grinning is searchable)', () => {
    const grinning = index.rows.find((row) => row[5] === '1F600');
    expect(grinning).toBeDefined();
    // "grinning" is an annotation word; the github shortcode "grinning"
    // must not be duplicated into tokens, but "+1"-style shortcodes of other
    // emojis must be present somewhere in the index.
    const thumbsUp = index.rows.find((row) => row[5] === '1F44D');
    expect(thumbsUp).toBeDefined();
    expect(` ${thumbsUp![3]} `).toContain(' thumbsup ');
  });
});

describe('search over the built index (fixture queries)', () => {
  const index = buildSearchIndex(records);
  const entries: SearchEntry[] = index.rows.map((row) => {
    const [slug, emoji, annotation, tokens, groupIndex, hexcode] = row;
    const entry: SearchEntry = {
      annotation,
      emoji,
      hexcode,
      hexLower: hexcode.toLowerCase(),
      group: index.groups[groupIndex] || '',
      subgroup: '',
      tags: tokens,
      slug,
      detailRoute: `/emoji/${slug}/`,
    };
    entry.searchIndex = buildEntrySearchIndex(entry);
    return entry;
  });

  const topSlugs = (query: string, n = 5) =>
    filterAndRankEntries(entries, query)
      .slice(0, n)
      .map((e) => e.slug);

  it('"fire" puts the fire emoji first', () => {
    expect(topSlugs('fire')[0]).toBe('fire');
  });

  it('"grin" surfaces grinning faces', () => {
    expect(topSlugs('grin').join(',')).toContain('grinning-face');
  });

  it('"shamrock" finds the shamrock', () => {
    expect(topSlugs('shamrock')[0]).toBe('shamrock');
  });

  it('shortcode text "thumbsup" finds thumbs up', () => {
    expect(topSlugs('thumbsup')[0]).toBe('thumbs-up');
  });

  it('returns nothing for gibberish', () => {
    expect(filterAndRankEntries(entries, 'xqzqxv').length).toBe(0);
  });
});
