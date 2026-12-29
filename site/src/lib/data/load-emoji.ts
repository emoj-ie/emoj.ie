import fs from 'node:fs/promises';
import path from 'node:path';
import type { EmojiEntry, Category, Subgroup, EmojiModel } from './types';
import { ensureTrailingSlash } from './slug';

const LOCAL_TEMPLATE = '/assets/emoji/base/{HEX}.svg';

const GROUP_DESCRIPTIONS: Record<string, string> = {
  'smileys-emotion': 'Faces and emotions for reactions, mood, and expression.',
  'people-body': 'People, body parts, gestures, and appearance modifiers.',
  'animals-nature': 'Animals, plants, weather, and nature-themed emojis.',
  'food-drink': 'Food, beverages, dishes, and meal-related symbols.',
  'travel-places': 'Places, transport, landmarks, and travel icons.',
  activities: 'Sports, games, events, and recreational symbols.',
  objects: 'Household, office, tools, and everyday object symbols.',
  symbols: 'Arrows, signs, punctuation, and symbolic marks.',
  flags: 'Country, subdivision, and symbolic flags.',
  component: 'Emoji building blocks including skin tone and hair style modifiers.',
  'extras-openmoji': 'OpenMoji-specific extras outside the core Unicode set.',
  'extras-unicode': 'Unicode extras and supporting symbols.',
};

/** Three flags are no section of their own: they go with the countries. */
const MERGED: Record<string, string> = { 'subdivision-flag': 'country-flag' };

const NOINDEX_GROUPS = new Set(['component']);

/** One record of the committed canonical dataset — see SCHEMA.md. */
interface CanonicalRecord {
  hexcode: string;
  emoji: string;
  annotation: string;
  slug: string;
  group: string;
  subgroup: string;
  order: number | null;
  keywords: string[];
  tags: string[];
  openmojiTags: string[];
  tts: string;
  unicodeVersion: string;
  emojiVersion: string;
  shortcodes: { github: string[]; slack: string[]; discord: string[] };
  isVariant: boolean;
  baseHex?: string;
  skintoneVariants?: string[];
  related: string[];
}

function compareKeys(a: string, b: string): number {
  return a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true });
}

const isRightFacingVariant = (annotation: string) => /\bfacing right\b/i.test(annotation);
const isGenderVariant = (annotation: string) => /^(man|woman)\b/i.test(annotation);

/** Repo root = the directory holding the emoji SVG assets. Works whether the
 *  process runs from site/ (vite build, vitest) or from the repo root. */
async function findRepoRoot(startDir: string): Promise<string> {
  let dir = path.resolve(startDir);
  for (;;) {
    try {
      await fs.access(path.join(dir, 'assets', 'emoji', 'base'));
      return dir;
    } catch {
      const parent = path.dirname(dir);
      if (parent === dir) {
        throw new Error(`Could not locate assets/emoji/base walking up from ${startDir}`);
      }
      dir = parent;
    }
  }
}

// Module-level cache
let cachedModel: EmojiModel | null = null;

export async function loadEmojiModel(): Promise<EmojiModel> {
  if (cachedModel) {
    return cachedModel;
  }

  const repoRoot = await findRepoRoot(process.cwd());
  const generatedPath = path.join(
    repoRoot,
    'site',
    'src',
    'lib',
    'data',
    'generated',
    'emoji.json'
  );

  // useLocalAsset must reflect actual file presence — anything else 404s.
  // Entries without a local file are drawn with the device's own glyph.
  const assetDir = path.join(repoRoot, 'assets', 'emoji', 'base');
  let localAssetFiles = new Set<string>();
  try {
    localAssetFiles = new Set(await fs.readdir(assetDir));
  } catch {
    // No local assets available: everything uses the device's glyph.
  }

  const records: CanonicalRecord[] = JSON.parse(await fs.readFile(generatedPath, 'utf8'));

  // Base records know their skin-tone variants; invert that so each variant
  // record can be classified without re-deriving tone data.
  const skintoneVariantHexes = new Set<string>();
  for (const record of records) {
    for (const tone of record.skintoneVariants || []) {
      skintoneVariantHexes.add(tone);
    }
  }

  const emojiEntries: EmojiEntry[] = records.map((record) => {
    const hexLower = record.hexcode.toLowerCase();
    const assetHex = record.hexcode;
    const isSkinTone = skintoneVariantHexes.has(record.hexcode);
    const groupNoindex = NOINDEX_GROUPS.has(record.group);
    const noindex = groupNoindex || record.isVariant;

    return {
      annotation: record.annotation,
      emoji: record.emoji,
      hexcode: record.hexcode,
      hexLower,
      group: record.group,
      subgroup: MERGED[record.subgroup] ?? record.subgroup,
      slug: record.slug,
      pageSlug: record.slug,
      detailRoute: `/emoji/${record.slug}/`,
      isSkinToneVariant: isSkinTone,
      isRightFacingVariant: isRightFacingVariant(record.annotation),
      isGenderVariant: isGenderVariant(record.annotation),
      isVariant: record.isVariant,
      baseHex: (record.baseHex || record.hexcode).toLowerCase(),
      noindex,
      indexable: !noindex && !record.isVariant,
      assetHex,
      localAssetPath: LOCAL_TEMPLATE.replace('{HEX}', assetHex),
      useLocalAsset: localAssetFiles.has(`${assetHex}.svg`),
      cldrShortName: record.tts,
      cldrKeywords: record.keywords,
      tags: record.tags,
      openmoji_tags: record.openmojiTags,
      unicode: record.unicodeVersion || undefined,
      emojiVersion: record.emojiVersion || undefined,
      shortcodes: record.shortcodes,
      related: record.related,
      skintoneVariants: record.skintoneVariants,
      order: record.order ?? Infinity,
    };
  });

  // Display order: groups and subgroups alphabetical, emojis by OpenMoji
  // order within a subgroup (ties and missing order fall back to hexcode).
  const orderByHex = new Map(records.map((r) => [r.hexcode, r.order]));
  emojiEntries.sort((a, b) => {
    const groupCmp = compareKeys(a.group, b.group);
    if (groupCmp !== 0) return groupCmp;
    const subCmp = compareKeys(a.subgroup, b.subgroup);
    if (subCmp !== 0) return subCmp;
    const ao = orderByHex.get(a.hexcode);
    const bo = orderByHex.get(b.hexcode);
    if (ao != null && bo != null && ao !== bo) return ao - bo;
    if (ao != null && bo == null) return -1;
    if (ao == null && bo != null) return 1;
    return compareKeys(a.hexcode, b.hexcode);
  });

  // Build groups and categories
  const subgroupEntryLookup = new Map<string, EmojiEntry[]>();
  const groupSubgroups = new Map<string, Set<string>>();
  for (const entry of emojiEntries) {
    const key = `${entry.group}::${entry.subgroup}`;
    if (!subgroupEntryLookup.has(key)) {
      subgroupEntryLookup.set(key, []);
    }
    subgroupEntryLookup.get(key)!.push(entry);
    if (!groupSubgroups.has(entry.group)) {
      groupSubgroups.set(entry.group, new Set());
    }
    groupSubgroups.get(entry.group)!.add(entry.subgroup);
  }

  const groups: Category[] = [...groupSubgroups.keys()].sort(compareKeys).map((groupKey) => {
    const groupRoute = ensureTrailingSlash(groupKey);
    const groupNoindex = NOINDEX_GROUPS.has(groupKey);

    const subgroupItems: Subgroup[] = [...groupSubgroups.get(groupKey)!]
      .sort(compareKeys)
      .map((subgroupKey) => ({
        key: subgroupKey,
        title: subgroupKey.replace(/-/g, ' '),
        route: ensureTrailingSlash(`${groupKey}/${subgroupKey}`),
        noindex: groupNoindex,
        description: `Explore ${subgroupKey.replace(/-/g, ' ')} emojis.`,
        emojis: subgroupEntryLookup.get(`${groupKey}::${subgroupKey}`) || [],
      }));

    return {
      key: groupKey,
      title: groupKey.replace(/-/g, ' '),
      route: `/${groupRoute}`,
      noindex: groupNoindex,
      description: GROUP_DESCRIPTIONS[groupKey] || `Explore ${groupKey.replace(/-/g, ' ')} emojis.`,
      subgroups: subgroupItems,
    };
  });

  const categories = groups.map((group) => ({
    key: group.key,
    title: group.title,
    route: group.route,
    noindex: group.noindex,
    description: group.description,
    subgroups: group.subgroups,
  }));

  cachedModel = {
    groups,
    categories,
    emojiEntries,
  };

  return cachedModel;
}

/**
 * Reset the module-level cache (useful for testing).
 */
export function resetCache(): void {
  cachedModel = null;
}
