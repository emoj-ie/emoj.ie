/**
 * UI strings (issue #22). No i18n library — two locales and a few dozen
 * strings; a typed dictionary wins on bytes and ceremony. The `Messages`
 * type makes a missing key in either locale a compile error
 * (demonstrated in __tests__/messages.test.ts).
 *
 * Scope note: this ships the mechanism plus the strings the GA smoke
 * slice renders. Issue #24 (full Irish locale) completes the sweep.
 */

export type Locale = 'en' | 'ga';

export interface Messages {
  siteTagline: string;
  searchPlaceholder: string;
  skipToContent: string;
  breadcrumbHome: string;
  copy: string;
  copied: string;
  emojiOfTheDay: string;
  collectionsTitle: string;
  localeSwitchLabel: string;
  /** Hero line on the locale's home page. */
  homeIntro: string;
  /** "{name} emoji — copy, codepoints, meaning" style title suffix. */
  detailTitleSuffix: string;
  gaSmokeShelfTitle: string;
  gaSmokeShelfIntro: string;
}

const messages = {
  en: {
    siteTagline: 'The fast, friendly emoji reference',
    searchPlaceholder: 'Search emojis...',
    skipToContent: 'Skip To Main Content',
    breadcrumbHome: 'Home',
    copy: 'Copy',
    copied: 'Copied',
    emojiOfTheDay: 'Emoji of the day',
    collectionsTitle: 'Collections',
    localeSwitchLabel: 'Gaeilge',
    homeIntro: 'Find, copy and learn about every emoji — fast.',
    detailTitleSuffix: 'emoji — copy, codepoints, meaning',
    gaSmokeShelfTitle: 'Emojis as Gaeilge',
    gaSmokeShelfIntro: 'A taste of the Irish emoji reference — more on the way.',
  },
  ga: {
    siteTagline: 'An tagairt emoji atá tapa agus cairdiúil',
    searchPlaceholder: 'Cuardaigh emojis...',
    skipToContent: 'Léim go dtí an príomhábhar',
    breadcrumbHome: 'Baile',
    copy: 'Cóipeáil',
    copied: 'Cóipeáladh',
    emojiOfTheDay: 'Emoji an lae',
    collectionsTitle: 'Bailiúcháin',
    localeSwitchLabel: 'English',
    homeIntro: 'Aimsigh, cóipeáil agus foghlaim faoi gach emoji — go tapa.',
    detailTitleSuffix: 'emoji — cóipeáil, códphointí, brí',
    gaSmokeShelfTitle: 'Emojis as Gaeilge',
    gaSmokeShelfIntro: 'Blaiseadh den tagairt emoji Ghaeilge — tuilleadh ar an mbealach.',
  },
} satisfies Record<Locale, Messages>;

export function t(locale: Locale, key: keyof Messages): string {
  return messages[locale][key];
}

/** Narrow an optional route param to a Locale. */
export function localeFromParam(lang: string | undefined): Locale {
  return lang === 'ga' ? 'ga' : 'en';
}
