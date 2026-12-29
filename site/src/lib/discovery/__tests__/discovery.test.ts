import { describe, it, expect } from 'vitest';
import { loadEmojiModel } from '../../data/load-emoji';
import { emojiDays } from '../days';
import { dublinDateString, pickEotd, plain } from '../eotd';
import { COLLECTIONS } from '../collections';
import { COLOURS } from '../colours';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SearchEntry } from '../../search/engine';

describe('emoji of the day', () => {
  const days = emojiDays();
  const own = Object.entries(days).filter(([date]) => date.length === 5);

  it('has an emoji and a reason for every date in the year', () => {
    const dates = Array.from({ length: 366 }, (_, i) =>
      new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(5, 10)
    );
    expect(own.map(([date]) => date).sort()).toEqual(dates);
    for (const [date, [, reason]] of Object.entries(days)) {
      expect(reason.length, date).toBeGreaterThan(5);
      // What fits in the box on a small phone.
      expect(reason.length, date).toBeLessThanOrEqual(91);
    }
  });

  it('names only emoji the site has, and none twice', async () => {
    const { emojiEntries } = await loadEmojiModel();
    const known = new Set(emojiEntries.map((e) => plain(e.emoji)));
    expect(Object.entries(days).filter(([, [emoji]]) => !known.has(plain(emoji)))).toEqual([]);
    const seen = own.map(([, [emoji]]) => emoji);
    expect(seen.filter((emoji, i) => seen.indexOf(emoji) !== i)).toEqual([]);
  });

  it('puts days that move about on the right date', () => {
    // Published dates.
    expect(days['2027-03-28'][1]).toBe('Easter Sunday');
    expect(days['2028-04-16'][1]).toBe('Easter Sunday');
    expect(days['2038-04-25'][1]).toBe('Easter Sunday');
    expect(days['2027-02-09'][1]).toBe('Pancake Tuesday');
    expect(days['2027-03-07'][1]).toBe('Mother’s Day in Ireland');
    expect(days['2027-06-20'][1]).toBe('Father’s Day in Ireland');
    expect(days['2027-11-25'][1]).toBe('Thanksgiving in the United States');
  });

  it('picks the moving day first, then the date', () => {
    const entries = [{ emoji: '🐣' }, { emoji: '🎄' }] as SearchEntry[];
    expect(pickEotd(entries, days, '2027-03-28')?.reason).toBe('Easter Sunday');
    expect(pickEotd(entries, days, '2027-12-25')?.entry.emoji).toBe('🎄');
    expect(pickEotd([], days, '2027-12-25')).toBeNull();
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
