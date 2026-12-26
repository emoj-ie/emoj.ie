import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildSearchIndex, type SearchIndexFile } from '../build-index';
import { filterAndRankEntries, buildEntrySearchIndex, type SearchEntry } from '../engine';

/**
 * Semantic-search fixtures (issue #18): the contract. For each query the
 * expected emoji must appear in the TOP 10 against the full real dataset.
 */

let entries: SearchEntry[] = [];
let index: SearchIndexFile;

beforeAll(() => {
  const dataPath = resolve(__dirname, '../../data/generated/emoji.json');
  const records = JSON.parse(readFileSync(dataPath, 'utf8'));
  index = buildSearchIndex(records);
  entries = index.rows.map((row) => {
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
    };
    entry.searchIndex = buildEntrySearchIndex(entry);
    return entry;
  });
});

function top10Hex(query: string): string[] {
  return filterAndRankEntries(entries, query)
    .slice(0, 10)
    .map((e) => String(e.hexcode));
}

// Query → hexcodes that must be in the top 10 (canonical FE0F-less form).
const FIXTURES: [string, string[]][] = [
  ['happy', ['1F600', '1F604', '1F60A']],
  ['angry', ['1F620', '1F621', '1F92C']],
  ['love', ['2764', '1F60D', '1F970']],
  ['luck', ['1F340', '2618']],
  ['party', ['1F389', '1F973']],
  ['sad', ['1F622', '1F62D']],
  ['laugh', ['1F602', '1F923']],
  ['scared', ['1F628', '1F631']],
  ['tired', ['1F634', '1F62A']],
  ['sick', ['1F912', '1F922']],
  ['hungry', ['1F60B', '1F355']],
  ['coffee', ['2615']],
  ['beer', ['1F37A', '1F37B']],
  ['christmas', ['1F384', '1F385']],
  ['halloween', ['1F383', '1F47B']],
  ['birthday', ['1F382', '1F389']],
  ['dog', ['1F436', '1F415']],
  ['cat', ['1F431', '1F408']],
  ['yes', ['1F44D', '2705']],
  ['no', ['1F645', '26D4']],
  ['thanks', ['1F64F']],
  ['congrats', ['1F44F', '1F389']],
  ['ireland', ['1F1EE-1F1EA', '2618']],
  ['money', ['1F4B0', '1F911']],
  ['sleep', ['1F634', '1F4A4']],
];

describe('semantic search fixtures', () => {
  it.each(FIXTURES)('"%s" surfaces the expected emoji in the top 10', (query, expected) => {
    const top = top10Hex(query);
    for (const hex of expected) {
      expect(top, `query "${query}" top10: ${top.join(', ')}`).toContain(hex);
    }
  });

  it('concept-only matches rank below direct annotation matches', () => {
    // "fire" — the fire emoji itself (annotation match) must beat
    // concept-tagged members like the fire engine.
    const top = top10Hex('fire');
    expect(top[0]).toBe('1F525');
  });

  it('excluded emoji stay out: sweat droplets is not "sad"', () => {
    const results = filterAndRankEntries(entries, 'sad')
      .slice(0, 20)
      .map((e) => e.hexcode);
    expect(results).not.toContain('1F4A6');
  });

  it('index stays within the CI gzip budget shape (row count sanity)', () => {
    expect(index.rows.length).toBeGreaterThan(1800);
    expect(index.version).toBe(2);
  });
});
