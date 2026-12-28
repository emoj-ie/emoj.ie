import { describe, it, expect } from 'vitest';
import { fnv1a, dublinDateString, pickEotd, eligibleEntries, EOTD_GROUPS } from '../eotd';
import { COLLECTIONS } from '../collections';
import { COLOURS } from '../colours';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SearchEntry } from '../../search/engine';

function syntheticEntries(): SearchEntry[] {
  const groups = [
    'smileys-emotion',
    'people-body',
    'animals-nature',
    'food-drink',
    'activities',
    'flags',
    'symbols',
    'component',
    'travel-places',
    'objects',
  ];
  const entries: SearchEntry[] = [];
  for (let i = 0; i < 200; i += 1) {
    entries.push({
      annotation: `emoji ${i}`,
      emoji: '😀',
      group: groups[i % groups.length],
      slug: `emoji-${i}`,
    });
  }
  return entries;
}

describe('emoji of the day', () => {
  it('is deterministic: same date, same pick and line', () => {
    const entries = syntheticEntries();
    const a = pickEotd(entries, '2026-12-26');
    const b = pickEotd(entries, '2026-12-26');
    expect(a).not.toBeNull();
    expect(a?.entry).toBe(b?.entry);
    expect(a?.line).toBe(b?.line);
  });

  it('changes across consecutive dates (at least sometimes)', () => {
    const entries = syntheticEntries();
    const picks = new Set<string>();
    for (let day = 1; day <= 10; day += 1) {
      const date = `2026-11-${String(day).padStart(2, '0')}`;
      picks.add(String(pickEotd(entries, date)?.entry.slug));
    }
    // 10 days over 100 eligible entries: expect real variety.
    expect(picks.size).toBeGreaterThan(5);
  });

  it('never selects excluded groups across a full year', () => {
    const entries = syntheticEntries();
    for (let day = 0; day < 366; day += 1) {
      const d = new Date(Date.UTC(2026, 0, 1 + day));
      const pick = pickEotd(entries, d.toISOString().slice(0, 10));
      expect(EOTD_GROUPS.has(String(pick?.entry.group))).toBe(true);
    }
  });

  it('line always includes the emoji name', () => {
    const entries = syntheticEntries();
    const pick = pickEotd(entries, '2027-03-17');
    expect(pick?.line).toContain(String(pick?.entry.annotation));
  });

  it('returns null with no eligible entries', () => {
    expect(pickEotd([{ group: 'flags' }], '2026-12-26')).toBeNull();
    expect(pickEotd([], '2026-12-26')).toBeNull();
  });

  it('eligibleEntries keeps index order', () => {
    const entries = syntheticEntries();
    const eligible = eligibleEntries(entries);
    const positions = eligible.map((e) => entries.indexOf(e));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it('fnv1a matches known vectors', () => {
    // Published FNV-1a 32-bit test vectors.
    expect(fnv1a('')).toBe(0x811c9dc5);
    expect(fnv1a('a')).toBe(0xe40c292c);
    expect(fnv1a('foobar')).toBe(0xbf9cf968);
  });

  it('dublinDateString formats an injected instant in Dublin time', () => {
    // 2026-06-30T23:30:00Z is already 00:30 on July 1st in Dublin (IST).
    expect(dublinDateString(new Date('2026-06-30T23:30:00Z'))).toBe('2026-07-01');
    // In winter Dublin is UTC: still June... December 31st stays itself.
    expect(dublinDateString(new Date('2026-12-31T23:30:00Z'))).toBe('2026-12-31');
  });
});

describe('collections data', () => {
  const records: Array<{ hexcode: string; isVariant?: boolean }> = JSON.parse(
    readFileSync(join(__dirname, '../../data/generated/emoji.json'), 'utf8')
  );
  const byHex = new Map(records.map((r) => [r.hexcode, r]));
  const byStripped = new Map(records.map((r) => [r.hexcode.replace(/-FE0F/g, ''), r]));

  it('has 36 collections with unique slugs', () => {
    expect(COLLECTIONS).toHaveLength(36);
    expect(new Set(COLLECTIONS.map((c) => c.slug)).size).toBe(36);
  });

  it('every member resolves to a non-variant dataset record', () => {
    for (const c of COLLECTIONS) {
      for (const hex of c.hexcodes) {
        const rec = byHex.get(hex) ?? byStripped.get(hex);
        expect(rec, `${c.slug}: ${hex} must resolve`).toBeTruthy();
        expect(rec?.isVariant, `${c.slug}: ${hex} must not be a variant`).toBeFalsy();
      }
    }
  });

  it('sizes stay within the 12-24 editorial window, no duplicates', () => {
    for (const c of COLLECTIONS) {
      expect(c.hexcodes.length).toBeGreaterThanOrEqual(12);
      expect(c.hexcodes.length).toBeLessThanOrEqual(24);
      expect(new Set(c.hexcodes).size).toBe(c.hexcodes.length);
      expect(c.blurb.length).toBeGreaterThan(20);
    }
  });
});

describe('emoji by colour', () => {
  const known = new Set(
    (
      JSON.parse(readFileSync(join(__dirname, '../../data/generated/emoji.json'), 'utf8')) as {
        emoji: string;
        isVariant?: boolean;
      }[]
    )
      .filter((e) => !e.isVariant)
      .map((e) => e.emoji.replaceAll('\uFE0F', ''))
  );

  it.each(COLOURS)('$slug: every emoji exists and is there once', ({ emoji, preview }) => {
    const bare = emoji.map((e) => e.replaceAll('\uFE0F', ''));
    expect(bare.filter((e) => !known.has(e))).toEqual([]);
    expect(new Set(bare).size).toBe(bare.length);
    expect(preview.split(' ').filter((e) => !emoji.includes(e))).toEqual([]);
  });

  it('no emoji has two colours', () => {
    const all = COLOURS.flatMap((c) => c.emoji);
    expect(all.filter((e, i) => all.indexOf(e) !== i)).toEqual([]);
  });
});
