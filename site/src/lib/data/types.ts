export interface EmojiEntry {
  annotation: string;
  emoji: string;
  hexcode: string;
  hexLower: string;
  group: string;
  subgroup: string;
  slug: string;
  pageSlug: string;
  detailRoute: string;
  isSkinToneVariant: boolean;
  isRightFacingVariant: boolean;
  isGenderVariant: boolean;
  isVariant: boolean;
  baseHex: string;
  noindex: boolean;
  indexable: boolean;
  assetHex: string;
  localAssetPath: string;
  useLocalAsset: boolean;
  cldrShortName: string;
  cldrKeywords: string[];
  tags: string[];
  openmoji_tags: string[];
  /** Unicode version, e.g. "1.0" (empty for OpenMoji extras). */
  unicode?: string;
  /** Emoji spec version from Emojibase, e.g. "12.1". */
  emojiVersion?: string;
  shortcodes?: { github: string[]; slack: string[]; discord: string[] };
  /** Hexcodes (upper) of related non-variant emojis, capped at 12. */
  related?: string[];
  /** Hexcodes (upper) of this base emoji's skin-tone variants. */
  skintoneVariants?: string[];
  /** Position in Unicode's emoji order; extras sort last. */
  order: number;
}

export interface Subgroup {
  key: string;
  title: string;
  route: string;
  noindex: boolean;
  description: string;
  emojis: EmojiEntry[];
}

export interface Category {
  key: string;
  title: string;
  route: string;
  noindex: boolean;
  description: string;
  subgroups: Subgroup[];
}

export interface EmojiModel {
  groups: Category[];
  categories: Category[];
  emojiEntries: EmojiEntry[];
}
