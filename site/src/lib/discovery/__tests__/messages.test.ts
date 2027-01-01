import { describe, it, expect } from 'vitest';
import { asWords, messagesFor } from '../../search/messages';
import { messageCards } from '../cards';
import { MESSAGE_THEMES } from '../messages';
import { searchMessages, themeAnswers } from '../search-messages';

describe('messages', () => {
  it('fill their rows, never repeat within a page, and each carry an emoji', () => {
    for (const m of MESSAGE_THEMES) {
      expect(m.english, m.slug).toHaveLength(12);
      expect(m.irish, m.slug).toHaveLength(6);
      const all = [...m.english, ...m.irish.map(([text]) => text)];
      expect(new Set(all).size, m.slug).toBe(18);
      for (const text of all) {
        expect(text).toMatch(/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u);
        expect(text).not.toMatch(/['"]|\s\s/);
      }
    }
    expect(MESSAGE_THEMES).toHaveLength(25);
  });

  it('are asked for in words as search reads them, each by one theme', () => {
    const asked = MESSAGE_THEMES.flatMap((m) => m.asked.split('|'));
    expect(asked.filter((words) => words !== asWords(words))).toEqual([]);
    expect(new Set(asked).size).toBe(asked.length);
  });

  it.each([
    ['Happy New Year', 'new-year'],
    ['happy new y', 'new-year'],
    ['Valentine’s Day', 'valentines-day'],
    ["st patrick's day", 'st-patricks-day'],
    ['St Brigid’s Day', 'st-brigids-day'],
    ['Lá Fhéile Bríde', 'st-brigids-day'],
    ['Go raibh maith agat!', 'thank-you'],
    ['Lá breithe sona', 'birthday'],
    ['love', 'love'],
    ['happy', undefined],
    ['fire', undefined],
    ['', undefined],
  ])('"%s" offers %s', (query, slug) => {
    expect(messagesFor(query, searchMessages('en'))?.slug).toBe(slug);
  });

  it('lead to the best emoji, in Irish too', () => {
    expect(Object.keys(themeAnswers).filter((k) => !themeAnswers[k].length)).toEqual([]);
    expect(themeAnswers['la fheile padraig'][0]).toBe('☘️');
    expect(themeAnswers['ta bron orm'][0]).toBe('🙏');
    expect(themeAnswers['la fheile bride'][0]).toBe('🌱');
  });

  it('fill the last row of cards, three or six to a row', () => {
    for (const locale of ['en', 'ga'] as const) {
      expect(messageCards(locale).length % 6).toBe(0);
      expect(messageCards(locale, 'st-brigids-day')).toHaveLength(12);
    }
  });

  it('fit a search result', () => {
    for (const m of MESSAGE_THEMES) {
      expect(`${m.en} messages with emoji to copy and paste | emoj.ie`.length).toBeLessThanOrEqual(
        65
      );
      expect(`${m.ga}: teachtaireachtaí | emoj.ie`.length).toBeLessThanOrEqual(65);
    }
  });
});
