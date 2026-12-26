/**
 * Search data management.
 *
 * Lazily fetches the compact prebuilt index (/search-index.json, ~60 KB
 * gzipped) on first user interaction or idle warm-up, expands each row into
 * an engine entry with a prebuilt per-entry index, and caches the result.
 */

import { buildEntrySearchIndex, type SearchEntry } from './engine';
import type { SearchIndexFile, SearchIndexRow } from './build-index';

type ServedRow = [...SearchIndexRow, 0 | 1];

let cachedData: SearchEntry[] | null = null;
let loadPromise: Promise<SearchEntry[]> | null = null;

function rowToEntry(row: ServedRow, groups: string[]): SearchEntry {
  const [slug, emoji, annotation, tokens, groupIndex, hexcode, useLocalAsset] = row;
  const entry: SearchEntry = {
    annotation,
    emoji,
    hexcode,
    hexLower: hexcode.toLowerCase(),
    group: groups[groupIndex] || '',
    subgroup: '',
    tags: tokens,
    slug,
    detailRoute: `/emoji/${slug}/`,
    useLocalAsset: useLocalAsset === 1,
  };
  entry.searchIndex = buildEntrySearchIndex(entry);
  return entry;
}

/**
 * Lazily fetch and index search data.
 * Only fetches once; subsequent calls return cached data.
 */
export async function loadSearchData(): Promise<SearchEntry[]> {
  if (cachedData) return cachedData;

  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const response = await fetch('/search-index.json');
    if (!response.ok) {
      throw new Error(`Failed to load search index: ${response.status}`);
    }

    const index = (await response.json()) as Omit<SearchIndexFile, 'rows'> & {
      rows: ServedRow[];
    };
    cachedData = index.rows.map((row) => rowToEntry(row, index.groups));
    return cachedData;
  })();

  return loadPromise;
}

/**
 * Fire-and-forget warm-up: fetch and parse the index while the browser is
 * idle so the first keystroke after focus doesn't pay for it. Never blocks
 * first paint (only called from onMount + requestIdleCallback).
 */
export function warmUpSearchData(): void {
  loadSearchData().catch(() => {
    // Warm-up is best-effort; a real search surfaces the error to the user.
  });
}
