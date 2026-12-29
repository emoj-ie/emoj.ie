/**
 * Search data management.
 *
 * Lazily fetches the compact prebuilt index (/search-index.json, ~60 KB
 * gzipped) on first user interaction or idle warm-up, expands each row into
 * an engine entry with a prebuilt per-entry index, and caches the result.
 */

import { buildEntrySearchIndex, type SearchEntry } from './engine';
import type { SearchIndexFile, SearchIndexRow } from './build-index';
import type { FoundMessages } from './messages';

type ServedRow = SearchIndexRow;

export type SearchLocale = 'en' | 'ga';

/** Well under the 50 ms after which a tap feels late, even throttled. */
const SLICE_MS = 8;

const answersFor: Partial<Record<SearchLocale, Record<string, string[]>>> = {};

/** Written-down best results, once the index has loaded. */
export const searchAnswers = (locale: SearchLocale) => answersFor[locale] ?? {};

const messagesIn: Partial<Record<SearchLocale, FoundMessages[]>> = {};

/** Ready-made messages by theme, once the index has loaded. */
export const messageThemes = (locale: SearchLocale) => messagesIn[locale] ?? [];

const cachedData: Partial<Record<SearchLocale, SearchEntry[]>> = {};
const loadPromises: Partial<Record<SearchLocale, Promise<SearchEntry[]>>> = {};

function rowToEntry(
  row: ServedRow,
  groups: string[],
  subgroups: string[],
  locale: SearchLocale
): SearchEntry {
  const [slug, emoji, annotation, tokens, groupIndex, hexcode, subgroupIndex] = row;
  const entry: SearchEntry = {
    annotation,
    emoji,
    hexcode,
    hexLower: hexcode.toLowerCase(),
    group: groups[groupIndex] || '',
    subgroup: subgroups[subgroupIndex] || '',
    tags: tokens,
    slug,
    detailRoute: locale === 'ga' ? `/ga/emoji/${slug}/` : `/emoji/${slug}/`,
  };
  entry.searchIndex = buildEntrySearchIndex(entry);
  return entry;
}

/**
 * Lazily fetch and index search data.
 * Only fetches once; subsequent calls return cached data.
 */
export async function loadSearchData(locale: SearchLocale = 'en'): Promise<SearchEntry[]> {
  const cached = cachedData[locale];
  if (cached) return cached;

  const pending = loadPromises[locale];
  if (pending) return pending;

  const promise = (async () => {
    const url = locale === 'ga' ? '/search-index.ga.json' : '/search-index.json';
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load search index: ${response.status}`);
    }

    const index = (await response.json()) as Omit<SearchIndexFile, 'rows'> & {
      rows: ServedRow[];
      answers?: Record<string, string[]>;
      messages?: FoundMessages[];
    };
    answersFor[locale] = index.answers;
    messagesIn[locale] = index.messages;
    // Tokenizing thousands of rows takes long enough to make a tap feel
    // stuck on a slow phone, so it is done in slices with a breath between.
    const entries: SearchEntry[] = [];
    let sliceStart = performance.now();
    for (const row of index.rows) {
      entries.push(rowToEntry(row, index.groups, index.subgroups ?? [], locale));
      if (performance.now() - sliceStart > SLICE_MS) {
        await new Promise((resume) => setTimeout(resume));
        sliceStart = performance.now();
      }
    }
    cachedData[locale] = entries;
    return entries;
  })();
  loadPromises[locale] = promise;
  // A rejected promise must not stay cached: the next call (next focus,
  // next warm-up) should retry the fetch instead of replaying the failure.
  promise.catch(() => {
    if (loadPromises[locale] === promise) delete loadPromises[locale];
  });
  return promise;
}

/**
 * Fire-and-forget warm-up: fetch and parse the index while the browser is
 * idle so the first keystroke after focus doesn't pay for it. Never blocks
 * first paint (only called from onMount + requestIdleCallback).
 */
export function warmUpSearchData(locale: SearchLocale = 'en'): void {
  loadSearchData(locale).catch(() => {
    // Warm-up is best-effort; a real search surfaces the error to the user.
  });
}
