/**
 * Cross-locale URL mapping (issue #22). GA slugs come from the pipeline's
 * slugs.ga.json (CLDR ga tts through the same slugify rules). While the
 * smoke slice is in effect only these pages have counterparts; issue #24
 * scales the data without touching this module's API.
 */

import gaSlugs from '../data/generated/slugs.ga.json';

export interface GaEntry {
  slug: string;
  annotation: string;
  keywords: string[];
}

const byHex: Record<string, GaEntry> = gaSlugs as Record<string, GaEntry>;

const bySlug = new Map<string, { hexcode: string } & GaEntry>(
  Object.entries(byHex).map(([hexcode, entry]) => [entry.slug, { hexcode, ...entry }])
);

/** GA entry for a canonical dataset hexcode, if the GA slice covers it. */
export function gaEntryForHex(hexcode: string): GaEntry | null {
  return byHex[hexcode] ?? byHex[hexcode.replace(/-FE0F/g, '')] ?? null;
}

/** Resolve a /ga/emoji/{slug}/ to its hexcode + GA data. */
export function gaEntryForSlug(slug: string): ({ hexcode: string } & GaEntry) | null {
  return bySlug.get(slug) ?? null;
}

export function allGaEntries(): Array<{ hexcode: string } & GaEntry> {
  return [...bySlug.values()];
}
