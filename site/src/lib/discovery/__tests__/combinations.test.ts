import { describe, expect, it } from 'vitest';
import { COMBINATIONS } from '../combinations';

const letters = new Intl.Segmenter('en', { granularity: 'grapheme' });

describe('emoji combinations', () => {
  it.each(COMBINATIONS.map((s) => [s.id, s] as const))('%s fills its rows', (_, set) => {
    const texts = set.items.map(([text]) => text);
    expect(new Set(texts).size).toBe(12);
    for (const text of texts) {
      const emoji = [...letters.segment(text)].map((s) => s.segment);
      expect(emoji.length, text).toBeGreaterThan(1);
      expect(emoji.length, text).toBeLessThan(4);
      for (const e of emoji) expect(e, text).toMatch(/^\p{RGI_Emoji}$/v);
    }
  });

  it('has each theme once', () => {
    expect(new Set(COMBINATIONS.map((s) => s.id)).size).toBe(COMBINATIONS.length);
  });
});
