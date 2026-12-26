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
  searchLabel: string;
  searchResultsLabel: string;
  noResults: string;
  resultsCount: string;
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
  copySection: string;
  facts: string;
  version: string;
  addedIn: string;
  category: string;
  subgroup: string;
  cldrName: string;
  hexCode: string;
  alsoKnownAs: string;
  keywords: string;
  meaning: string;
  skinTones: string;
  variants: string;
  howItLooks: string;
  relatedEmoji: string;
  whatsNew: string;
  emojisCount: string;
  browseAll: string;
}

const messages = {
  en: {
    siteTagline: 'The fast, friendly emoji reference',
    searchPlaceholder: 'Search emojis...',
    searchLabel: 'Search emojis',
    searchResultsLabel: 'Search results',
    noResults: 'No results',
    resultsCount: 'Results',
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
    copySection: 'Copy',
    facts: 'Facts',
    version: 'Version',
    addedIn: 'Added in',
    category: 'Category',
    subgroup: 'Subgroup',
    cldrName: 'CLDR name',
    hexCode: 'Hex code',
    alsoKnownAs: 'Also known as',
    keywords: 'Keywords',
    meaning: 'Meaning',
    skinTones: 'Skin Tone Variants',
    variants: 'Variants',
    howItLooks: 'How it looks elsewhere',
    relatedEmoji: 'Related emoji',
    whatsNew: "What's new",
    emojisCount: 'emojis',
    browseAll: 'Browse all',
  },
  ga: {
    siteTagline: 'An tagairt emoji atá tapa agus cairdiúil',
    searchPlaceholder: 'Cuardaigh emojis...',
    searchLabel: 'Cuardaigh emojis',
    searchResultsLabel: 'Torthaí cuardaigh',
    noResults: 'Gan torthaí',
    resultsCount: 'Torthaí',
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
    copySection: 'Cóipeáil',
    facts: 'Fíricí',
    version: 'Leagan',
    addedIn: 'Curtha leis in',
    category: 'Catagóir',
    subgroup: 'Foghrúpa',
    cldrName: 'Ainm CLDR',
    hexCode: 'Cód heics',
    alsoKnownAs: 'Ainmneacha eile',
    keywords: 'Eochairfhocail',
    meaning: 'Brí',
    skinTones: 'Leaganacha datha craicinn',
    variants: 'Leaganacha',
    howItLooks: 'Mar a fheictear in áiteanna eile',
    relatedEmoji: 'Emojis gaolmhara',
    whatsNew: 'Nuacht',
    emojisCount: 'emoji',
    browseAll: 'Féach ar gach ceann',
  },
} satisfies Record<Locale, Messages>;

export function t(locale: Locale, key: keyof Messages): string {
  return messages[locale][key];
}

/** Narrow an optional route param to a Locale. */
export function localeFromParam(lang: string | undefined): Locale {
  return lang === 'ga' ? 'ga' : 'en';
}
