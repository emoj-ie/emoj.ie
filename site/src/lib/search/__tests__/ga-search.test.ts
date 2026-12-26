import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { filterAndRankEntries, buildEntrySearchIndex, type SearchEntry } from '../engine';
import type { SearchIndexFile } from '../build-index';

/**
 * GA search fixtures (issue #24): common Irish queries against the real
 * generated GA index. Expected emoji must appear in the TOP 10.
 */

let entries: SearchEntry[] = [];

beforeAll(() => {
  const indexPath = resolve(__dirname, '../../data/generated/search-index.ga.json');
  const index: SearchIndexFile = JSON.parse(readFileSync(indexPath, 'utf8'));
  entries = index.rows.map((row) => {
    const [slug, emoji, annotation, tokens, groupIndex, hexcode, subgroupIndex] = row;
    const entry: SearchEntry = {
      annotation,
      emoji,
      hexcode,
      hexLower: hexcode.toLowerCase(),
      group: index.groups[groupIndex] || '',
      subgroup: index.subgroups[subgroupIndex] || '',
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

const FIXTURES: Array<[string, string[]]> = [
  // [GA query, hexcodes expected in top 10]
  ['grá', ['1F497']], // love → hearts (beating heart among them)
  ['gra', ['1F497']], // fada-less typing must work the same
  ['sásta', ['1F600']], // happy → grinning face
  ['fearg', ['1F620']], // anger
  ['ádh', ['1F340']], // luck → four-leaf clover
  ['cóisir', ['1F389']], // party → party popper
  ['madra', ['1F436']], // dog
  ['cat', ['1F431']], // cat
  ['seamróg', ['2618']], // shamrock by name
  ['croí dearg', ['2764']], // red heart by full GA name
  ['báisteach', ['1F327']], // rain → cloud with rain
  ['caife', ['2615']], // coffee
  ['airgead', ['1F4B0']], // money → money bag
  ['tine', ['1F525']], // fire
  ['féinín', ['1F933']], // selfie by GA annotation
  ['cóipcheart', ['00A9']], // © gets its CLDR ga name (padding fix)
  ['caipín eochrach', ['0023-FE0F-20E3']], // keycaps get CLDR ga names
  // Multi-word concept triggers (phrase n-grams in the engine):
  ['go raibh maith agat', ['1F64F']], // thanks → folded hands
  ['oíche shamhna', ['1F383']], // Halloween → jack-o-lantern
  ['lá breithe', ['1F382']], // birthday → cake
  ['le do thoil', ['1F64F']], // please → folded hands
];

describe('GA search fixtures', () => {
  for (const [query, expected] of FIXTURES) {
    it(`"${query}" surfaces ${expected.join(', ')}`, () => {
      const top = top10Hex(query);
      for (const hex of expected) {
        expect(top, `top10 for "${query}" was: ${top.join(', ')}`).toContain(hex);
      }
    });
  }

  it('"grá" fills the top 10 with hearts', () => {
    const top = filterAndRankEntries(entries, 'grá').slice(0, 10);
    const hearts = top.filter(
      (e) => String(e.annotation).includes('croí') || String(e.group) === 'smileys-emotion'
    );
    expect(hearts.length).toBeGreaterThanOrEqual(7);
  });

  it('GA annotations are searchable with and without fadas', () => {
    const withFada = top10Hex('seamróg');
    const without = top10Hex('seamrog');
    expect(withFada[0]).toBe(without[0]);
  });
});
