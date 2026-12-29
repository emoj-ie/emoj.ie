/** What the search index carries of each message theme. Build time only. */
import type { Locale } from '../i18n/messages';
import type { FoundMessages } from '../search/messages';
import { ANSWERS } from '../search/answers';
import { MESSAGE_THEMES } from './messages';

export const searchMessages = (locale: Locale): FoundMessages[] =>
  MESSAGE_THEMES.map((m) => ({
    slug: m.slug,
    title: locale === 'ga' ? `Teachtaireachtaí: ${m.ga}` : `${m.en} messages`,
    asked: m.asked,
    items: locale === 'ga' ? m.irish.slice(0, 3).map(([text]) => text) : m.english.slice(0, 3),
  }));

/** The best emoji for a theme, for every way of asking for it, Irish included. */
export const themeAnswers: Record<string, string[]> = Object.fromEntries(
  MESSAGE_THEMES.flatMap((m) => {
    const asked = m.asked.split('|');
    const best = asked.map((words) => ANSWERS[words]).find(Boolean) ?? [];
    return asked.map((words) => [words, ANSWERS[words] ?? best]);
  })
);
