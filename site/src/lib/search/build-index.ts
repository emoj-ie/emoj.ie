/**
 * Search-index builder: canonical dataset records → the compact index served
 * as /search-index.json. Pure and deterministic; called by
 * site/data-pipeline/build.mjs and unit-tested in vitest.
 *
 * Row format (array-of-arrays parses ~3× faster than 3.6k objects — keep it):
 *   [slug, emoji, annotation, tokens, groupIndex, hexcode]
 * where `tokens` is one space-joined string of deduped search tokens that are
 * NOT already words of the annotation (the runtime indexes the annotation
 * separately, so repeating its words would only cost bytes). Tokens are NOT
 * pre-stemmed: the runtime expands stems with the same engine functions used
 * at query time, which keeps build-time and query-time stemming identical by
 * construction.
 *
 * Variants are not rows — tone handling stays on the base emoji.
 */
import { tokenizeSearch, isIndexableToken } from './engine.ts';
import { CONCEPTS } from './concepts.ts';

// v2: concept-expansion tokens (prefixed `~`, issue #18) joined the rows.
export const SEARCH_INDEX_VERSION = 3;

export type SearchIndexRow = [
  slug: string,
  emoji: string,
  annotation: string,
  tokens: string,
  groupIndex: number,
  hexcode: string,
  subgroupIndex: number,
];

export interface SearchIndexFile {
  version: number;
  groups: string[];
  subgroups: string[];
  rows: SearchIndexRow[];
}

/** FE0F never survives in canonical record hexcodes; authors may write it. */
function normalizeConceptHex(hex: string): string {
  return hex.toUpperCase().replace(/-FE0F/g, '');
}

interface ConceptMatcher {
  triggers: string[];
  triggersGa: string[];
  singleWords: Set<string>;
  phrases: string[];
  include: Set<string>;
  exclude: Set<string>;
}

const CONCEPT_MATCHERS: ConceptMatcher[] = CONCEPTS.map((cluster) => {
  const singleWords = new Set<string>();
  const phrases: string[] = [];
  for (const term of cluster.keywordAny ?? []) {
    const normalized = term.toLowerCase().trim();
    if (normalized.includes(' ')) phrases.push(normalized);
    else if (normalized) singleWords.add(normalized);
  }
  return {
    triggers: [cluster.id, ...(cluster.triggers ?? [])],
    triggersGa: cluster.triggersGa ?? [],
    singleWords,
    phrases,
    include: new Set((cluster.include ?? []).map(normalizeConceptHex)),
    exclude: new Set((cluster.exclude ?? []).map(normalizeConceptHex)),
  };
});

/**
 * Concept triggers for one record. Two tiers (issue #18):
 *   `~~trigger` — explicit include member: author-asserted canon, scored
 *                 like a real keyword (tag weight) and stacking with any
 *                 direct match, so curated picks rise within the crowd.
 *   `~trigger`  — keyword-rule member: half tag weight, so rule-derived
 *                 concept-only matches rank below direct matches.
 * Deterministic order (table order).
 */
function conceptTokensFor(
  hexcode: string,
  wordSet: Set<string>,
  keywordStrings: string[],
  locale: 'en' | 'ga' = 'en'
): string[] {
  const hex = normalizeConceptHex(hexcode);
  const out: string[] = [];
  for (const matcher of CONCEPT_MATCHERS) {
    const triggers = locale === 'ga' ? matcher.triggersGa : matcher.triggers;
    if (triggers.length === 0) continue;
    if (matcher.exclude.has(hex)) continue;
    if (matcher.include.has(hex)) {
      for (const trigger of triggers) out.push(`~~${trigger}`);
      continue;
    }
    let member = false;
    for (const word of matcher.singleWords) {
      if (wordSet.has(word)) {
        member = true;
        break;
      }
    }
    if (!member && matcher.phrases.length > 0) {
      member = matcher.phrases.some((phrase) =>
        keywordStrings.some((keyword) => keyword.includes(phrase))
      );
    }
    if (member) {
      for (const trigger of triggers) out.push(`~${trigger}`);
    }
  }
  return out;
}

interface CanonicalRecordLike {
  hexcode: string;
  emoji: string;
  annotation: string;
  slug: string;
  group: string;
  subgroup: string;
  keywords: string[];
  tags: string[];
  openmojiTags: string[];
  shortcodes: { github: string[]; slack: string[]; discord: string[] };
  isVariant: boolean;
}

export function buildSearchIndex(
  records: CanonicalRecordLike[],
  options: { locale?: 'en' | 'ga'; conceptSource?: CanonicalRecordLike[] } = {}
): SearchIndexFile {
  const locale = options.locale ?? 'en';
  // Concept membership rules (keywordAny/include/exclude) are documented
  // against EN keywords, so a localized index can pass the EN records here
  // while its rows carry localized tokens (issue #24).
  const conceptByHex = new Map((options.conceptSource ?? records).map((r) => [r.hexcode, r]));
  const groups: string[] = [];
  const groupIndexByName = new Map<string, number>();
  const subgroups: string[] = [];
  const subgroupIndexByName = new Map<string, number>();

  const rows: SearchIndexRow[] = [];
  for (const record of records) {
    if (record.isVariant) continue;

    let groupIndex = groupIndexByName.get(record.group);
    if (groupIndex === undefined) {
      groupIndex = groups.length;
      groups.push(record.group);
      groupIndexByName.set(record.group, groupIndex);
    }

    const subgroupName = record.subgroup || '';
    let subgroupIndex = subgroupIndexByName.get(subgroupName);
    if (subgroupIndex === undefined) {
      subgroupIndex = subgroups.length;
      subgroups.push(subgroupName);
      subgroupIndexByName.set(subgroupName, subgroupIndex);
    }

    const annotationWords = new Set(tokenizeSearch(record.annotation));
    // Subgroup words ride in their own column (scored at the engine's
    // subgroup tier), so repeating them in tokens would only cost bytes.
    const subgroupWords = new Set(tokenizeSearch(subgroupName));
    const tokens = new Set<string>();
    const sources = [
      ...record.keywords,
      ...record.tags,
      ...record.openmojiTags,
      ...record.shortcodes.github,
      ...record.shortcodes.slack,
      ...record.shortcodes.discord,
    ];
    for (const source of sources) {
      // Shortcodes like "+1" or "flag_ie" tokenize to plain words; colons
      // never appear in emojibase values.
      for (const token of tokenizeSearch(source)) {
        if (annotationWords.has(token) || subgroupWords.has(token)) continue;
        if (!isIndexableToken(token)) continue;
        tokens.add(token);
      }
    }

    // Concept expansion (issue #18): membership by explicit hex list or
    // keyword rule; triggers land as `~`-prefixed half-weight tokens.
    // Membership inputs mirror the row-token construction exactly, but from
    // the concept-source record, so the EN index stays byte-identical and a
    // localized index shares EN membership (issue #24).
    const conceptRecord = conceptByHex.get(record.hexcode) ?? record;
    const conceptAnnotationWords = new Set(tokenizeSearch(conceptRecord.annotation));
    const conceptTokenSet = new Set<string>();
    for (const source of [
      ...conceptRecord.keywords,
      ...conceptRecord.tags,
      ...conceptRecord.openmojiTags,
      ...conceptRecord.shortcodes.github,
      ...conceptRecord.shortcodes.slack,
      ...conceptRecord.shortcodes.discord,
    ]) {
      for (const token of tokenizeSearch(source)) {
        if (conceptAnnotationWords.has(token)) continue;
        if (!isIndexableToken(token)) continue;
        conceptTokenSet.add(token);
      }
    }
    const keywordStrings = [
      ...conceptRecord.keywords,
      ...conceptRecord.tags,
      ...conceptRecord.openmojiTags,
    ].map((k) => String(k).toLowerCase());
    const conceptWordSet = new Set([...conceptAnnotationWords, ...conceptTokenSet]);
    const conceptTokens = conceptTokensFor(record.hexcode, conceptWordSet, keywordStrings, locale);

    rows.push([
      record.slug,
      record.emoji,
      record.annotation,
      [...[...tokens].sort(), ...conceptTokens].join(' '),
      groupIndex,
      record.hexcode,
      subgroupIndex,
    ]);
  }

  return { version: SEARCH_INDEX_VERSION, groups, subgroups, rows };
}
