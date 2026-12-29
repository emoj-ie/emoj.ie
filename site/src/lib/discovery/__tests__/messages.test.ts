import { describe, it, expect } from 'vitest';
import { MESSAGE_THEMES } from '../messages';

describe('messages', () => {
  it('fill their rows, never repeat within a page, and each carry an emoji', () => {
    for (const m of MESSAGE_THEMES) {
      expect(m.english, m.slug).toHaveLength(12);
      expect(m.irish, m.slug).toHaveLength(6);
      const all = [...m.english, ...m.irish.map(([text]) => text)];
      expect(new Set(all).size, m.slug).toBe(18);
      for (const text of all) {
        expect(text).toMatch(/\p{Extended_Pictographic}/u);
        expect(text).not.toMatch(/['"]|\s\s/);
      }
    }
    expect(MESSAGE_THEMES).toHaveLength(12);
  });

  it('fit a search result', () => {
    for (const m of MESSAGE_THEMES) {
      expect(`${m.en} messages with emoji to copy and paste | emoj.ie`.length).toBeLessThanOrEqual(
        65
      );
      expect(`${m.ga}: teachtaireachtaí emoji le cóipeáil | emoj.ie`.length).toBeLessThanOrEqual(
        65
      );
    }
  });
});
