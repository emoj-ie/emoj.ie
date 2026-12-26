/**
 * Emoji of the Day (issue #20): computed client-side, deterministically —
 * no daily rebuild. Same emoji for every visitor on the same Dublin day;
 * works offline (the search index is SW-cached).
 */

import type { SearchEntry } from '../search/engine';

/** Groups eligible for EotD — flags/symbols/components/extras are duds. */
export const EOTD_GROUPS = new Set([
  'smileys-emotion',
  'people-body',
  'animals-nature',
  'food-drink',
  'activities',
]);

/** 32-bit FNV-1a over a string. */
export function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** "YYYY-MM-DD" in Europe/Dublin for a given instant. */
export function dublinDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Dublin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Context-line pool in the site voice, keyed by group. `{emoji}` and
 * `{name}` are replaced at render. Picked by the same day-hash, so the
 * line is stable per day too. */
const LINES: Record<string, string[]> = {
  'smileys-emotion': [
    "Today's star: {emoji} {name}! Sprinkle it somewhere unexpected.",
    '{emoji} {name} woke up and chose main-character energy.',
    'Forecast: 100% chance of {emoji} {name} today.',
  ],
  'people-body': [
    '{emoji} {name} reporting for duty. Put it to work.',
    "Today's hero: {emoji} {name}. Every group chat needs one.",
    'Give it up for {emoji} {name} — carrying the conversation since forever.',
  ],
  'animals-nature': [
    'A wild {emoji} {name} appeared! It wants to be in your next message.',
    "Today's creature feature: {emoji} {name}.",
    '{emoji} {name} says hello. Say it back somewhere nice.',
  ],
  'food-drink': [
    "Today's special: {emoji} {name}. Chef's kiss optional.",
    'On the menu today: {emoji} {name}. No calories, all flavour.',
    '{emoji} {name} — because every chat is better with a snack.',
  ],
  activities: [
    "Today's plan: {emoji} {name}. Attendance mandatory, fun guaranteed.",
    '{emoji} {name} o\u2019clock. You know what to do.',
    'Activity of the day: {emoji} {name}. Warm-up not required.',
  ],
};

const FALLBACK_LINES = ["Today's star: {emoji} {name}! Sprinkle it somewhere unexpected."];

export interface EotdPick {
  entry: SearchEntry;
  line: string;
}

/** Entries eligible for EotD, in stable (index) order. */
export function eligibleEntries(entries: SearchEntry[]): SearchEntry[] {
  return entries.filter((e) => EOTD_GROUPS.has(String(e.group || '')));
}

/** Deterministic pick for a Dublin date string like "2026-12-26". */
export function pickEotd(entries: SearchEntry[], dateString: string): EotdPick | null {
  const eligible = eligibleEntries(entries);
  if (eligible.length === 0) return null;
  const hash = fnv1a(dateString);
  const entry = eligible[hash % eligible.length];
  const pool = LINES[String(entry.group || '')] ?? FALLBACK_LINES;
  const template = pool[hash % pool.length];
  const line = template
    .replace('{emoji}', String(entry.emoji || ''))
    .replace('{name}', String(entry.annotation || ''));
  return { entry, line };
}
