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
  searchPlaceholder: string;
  searchResultsLabel: string;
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
  styles: string;
  save: string;
  emojiStyle: string;
  device: string;
  useEverywhere: string;
  inUse: string;
  relatedEmoji: string;
  whatsNew: string;
  emojisCount: string;
  menu: string;
  close: string;
  categories: string;
  allCategories: string;
  newShort: string;
  compare: string;
  combinations: string;
  textFaces: string;
  textSymbols: string;
  heartMeanings: string;
  emojiMeanings: string;
  messages: string;
  install: string;
  installIos: string;
  installMenu: string;
  share: string;
  shareLink: string;
  byColour: string;
  howToType: string;
  favourites: string;
  builder: string;
  language: string;
  theme: string;
  themeLight: string;
  themeDark: string;
  themeAuto: string;
  popular: string;
  tapToCopy: string;
  recent: string;
  details: string;
  addToBuilder: string;
  skinTone: string;
  names: string;
  noResults: string;
  otherCategories: string;
  sections: string;
  favourite: string;
  copyBlocked: string;
  saved: string;
  saveFailed: string;
  licensing: string;
  builderFull: string;
  builderTray: string;
  builderEmpty: string;
  copyAll: string;
  copyLink: string;
  undo: string;
  clear: string;
  builderItem: string;
  pictures: string;
}

const messages = {
  en: {
    searchPlaceholder: 'Search emoji',
    searchResultsLabel: 'Search results',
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
    copySection: 'Copy',
    facts: 'Facts',
    version: 'Version',
    addedIn: 'Added in',
    category: 'Category',
    subgroup: 'Group',
    cldrName: 'CLDR name',
    hexCode: 'Hex code',
    alsoKnownAs: 'Also known as',
    keywords: 'Keywords',
    meaning: 'Meaning',
    skinTones: 'Skin tones',
    variants: 'Variants',
    styles: 'Styles',
    save: 'Save',
    emojiStyle: 'Emoji style',
    device: 'My device',
    useEverywhere: 'Use everywhere',
    inUse: 'In use',
    relatedEmoji: 'Related emoji',
    whatsNew: "What's new",
    emojisCount: 'emoji',
    menu: 'Menu',
    close: 'Close',
    categories: 'Categories',
    allCategories: 'All categories',
    newShort: 'New',
    compare: 'Compare',
    combinations: 'Emoji combinations',
    textFaces: 'Text faces',
    textSymbols: 'Text symbols',
    heartMeanings: 'Heart emoji meanings',
    emojiMeanings: 'Emoji meanings',
    messages: 'Messages with emoji',
    install: 'Add to home screen',
    installIos: 'Tap the browser’s share button, then “Add to Home Screen”.',
    installMenu: 'Open the browser’s menu, then tap “Add to Home screen” or “Install”.',
    share: 'Share',
    shareLink: 'Add a link to emoj.ie when sharing',
    byColour: 'Emoji by colour',
    howToType: 'How to type emoji',
    favourites: 'Favourites',
    builder: 'Combine',
    language: 'Language',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeAuto: 'Auto',
    popular: 'Popular',
    tapToCopy: 'Tap to copy',
    recent: 'Recent',
    details: 'Details',
    addToBuilder: 'Combine with more emoji',
    skinTone: 'Skin tone',
    names: 'names',
    noResults: 'Nothing found. Try a simpler word, or browse:',
    otherCategories: 'Other categories',
    sections: 'Sections',
    favourite: 'Favourite',
    saved: 'Saved',
    saveFailed: "Couldn't save the picture",
    copyBlocked: "Couldn't copy. Your browser blocked it",
    licensing: 'Licensing & attribution',
    builderFull: '50 emoji is the most',
    builderTray: 'Emoji to combine',
    builderEmpty: 'Tap emoji to add them here',
    copyAll: 'Copy all',
    copyLink: 'Copy link',
    undo: 'Undo',
    clear: 'Clear',
    builderItem: 'Tap to remove, Shift+arrows to reorder',
    pictures: 'OpenMoji pictures to look at and download',
  },
  ga: {
    searchPlaceholder: 'Cuardaigh emoji',
    searchResultsLabel: 'Torthaí cuardaigh',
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
    copySection: 'Cóipeáil',
    facts: 'Fíricí',
    version: 'Leagan',
    addedIn: 'Curtha leis in',
    category: 'Catagóir',
    subgroup: 'Grúpa',
    cldrName: 'Ainm CLDR',
    hexCode: 'Cód heics',
    alsoKnownAs: 'Ainmneacha eile',
    keywords: 'Eochairfhocail',
    meaning: 'Brí',
    skinTones: 'Leaganacha datha craicinn',
    variants: 'Leaganacha',
    styles: 'Stíleanna',
    save: 'Sábháil',
    emojiStyle: 'Stíl emoji',
    device: 'Mo ghléas',
    useEverywhere: 'Úsáid i ngach áit',
    inUse: 'In úsáid',
    relatedEmoji: 'Emoji gaolmhara',
    whatsNew: 'Nuacht',
    emojisCount: 'emoji',
    menu: 'Roghchlár',
    close: 'Dún',
    categories: 'Catagóirí',
    allCategories: 'Gach catagóir',
    newShort: 'Nua',
    compare: 'Cuir i gcomparáid',
    combinations: 'Teaglamaí emoji',
    textFaces: 'Aghaidheanna téacs',
    textSymbols: 'Siombailí téacs',
    heartMeanings: 'Bríonna na gcroíthe',
    emojiMeanings: 'Bríonna emoji',
    messages: 'Teachtaireachtaí',
    install: 'Cuir ar an scáileán baile',
    installIos: 'Tapáil cnaipe comhroinnte an bhrabhsálaí, ansin “Add to Home Screen”.',
    installMenu: 'Oscail roghchlár an bhrabhsálaí, ansin tapáil “Add to Home screen” nó “Install”.',
    share: 'Comhroinn',
    shareLink: 'Cuir nasc chuig emoj.ie leis agus tú ag comhroinnt',
    byColour: 'Emoji de réir datha',
    howToType: 'Conas emoji a chlóscríobh',
    favourites: 'Ceanáin',
    builder: 'Cumaisc',
    language: 'Teanga',
    theme: 'Téama',
    themeLight: 'Geal',
    themeDark: 'Dorcha',
    themeAuto: 'Uath.',
    popular: 'Coitianta',
    tapToCopy: 'Tapáil chun é a chóipeáil',
    recent: 'Le déanaí',
    details: 'Sonraí',
    addToBuilder: 'Cumaisc le tuilleadh emoji',
    skinTone: 'Dath craicinn',
    names: 'ainmneacha',
    noResults: 'Níor aimsíodh tada. Bain triail as focal níos simplí, nó brabhsáil:',
    otherCategories: 'Catagóirí eile',
    sections: 'Rannóga',
    favourite: 'Cuir le ceanáin',
    saved: 'Sábháilte',
    saveFailed: 'Níorbh fhéidir an pictiúr a shábháil',
    copyBlocked: 'Níorbh fhéidir cóipeáil. Chuir do bhrabhsálaí bac air',
    licensing: 'Ceadúnú agus aitheantas',
    builderFull: '50 emoji ar a mhéad',
    builderTray: 'Emoji le cumasc',
    builderEmpty: 'Tapáil emoji chun iad a chur anseo',
    copyAll: 'Cóipeáil gach rud',
    copyLink: 'Cóipeáil nasc',
    undo: 'Cealaigh',
    clear: 'Glan',
    builderItem: 'Tapáil chun é a bhaint, Shift+saigheada chun é a bhogadh',
    pictures: 'pictiúr OpenMoji le breathnú orthu agus le híoslódáil',
  },
} satisfies Record<Locale, Messages>;

export function t(locale: Locale, key: keyof Messages): string {
  return messages[locale][key];
}

/** The language of an address: also right on a page that does not exist. */
export const localeFromPath = (pathname: string): Locale =>
  /^\/ga(\/|$)/.test(pathname) ? 'ga' : 'en';

/** Narrow an optional route param to a Locale. */
export function localeFromParam(lang: string | undefined): Locale {
  return lang === 'ga' ? 'ga' : 'en';
}
