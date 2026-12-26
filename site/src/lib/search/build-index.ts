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

export const SEARCH_INDEX_VERSION = 1;

export type SearchIndexRow = [
  slug: string,
  emoji: string,
  annotation: string,
  tokens: string,
  groupIndex: number,
  hexcode: string,
];

export interface SearchIndexFile {
  version: number;
  groups: string[];
  rows: SearchIndexRow[];
}

interface CanonicalRecordLike {
  hexcode: string;
  emoji: string;
  annotation: string;
  slug: string;
  group: string;
  keywords: string[];
  tags: string[];
  openmojiTags: string[];
  shortcodes: { github: string[]; slack: string[]; discord: string[] };
  isVariant: boolean;
}

export function buildSearchIndex(records: CanonicalRecordLike[]): SearchIndexFile {
  const groups: string[] = [];
  const groupIndexByName = new Map<string, number>();

  const rows: SearchIndexRow[] = [];
  for (const record of records) {
    if (record.isVariant) continue;

    let groupIndex = groupIndexByName.get(record.group);
    if (groupIndex === undefined) {
      groupIndex = groups.length;
      groups.push(record.group);
      groupIndexByName.set(record.group, groupIndex);
    }

    const annotationWords = new Set(tokenizeSearch(record.annotation));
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
        if (annotationWords.has(token)) continue;
        if (!isIndexableToken(token)) continue;
        tokens.add(token);
      }
    }

    rows.push([
      record.slug,
      record.emoji,
      record.annotation,
      [...tokens].sort().join(' '),
      groupIndex,
      record.hexcode,
    ]);
  }

  return { version: SEARCH_INDEX_VERSION, groups, rows };
}
