import { describe, expect, it } from 'vitest';
import { THEMES, combinationsWith, emojiIn, taste } from '../combinations';

describe('emoji combinations', () => {
  it.each(THEMES.map((t) => [t.slug, t] as const))('%s is 24 pairs and 12 threes', (_, theme) => {
    expect(new Set(theme.pairs).size).toBe(24);
    expect(new Set(theme.threes).size).toBe(12);
    for (const [size, list] of [
      [2, theme.pairs],
      [3, theme.threes],
    ] as const)
      for (const text of list) {
        expect(emojiIn(text), text).toHaveLength(size);
        for (const e of emojiIn(text)) expect(e, text).toMatch(/^\p{RGI_Emoji}$/v);
      }
    expect(taste(theme)).toHaveLength(12);
  });

  it('has each theme once', () => {
    expect(new Set(THEMES.map((t) => t.slug)).size).toBe(THEMES.length);
  });

  it('finds the combinations an emoji is in, however it is spelled', () => {
    expect(combinationsWith('☘️')).toContain('☘️💚');
    expect(combinationsWith('☘')).toEqual(combinationsWith('☘️'));
    expect(combinationsWith('🦊')).toEqual(['🦊🌲', '🍁🦊', '🦊❄️']);
    expect(combinationsWith('🫥')).toEqual([]);
  });
});
