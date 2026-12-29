/**
 * Emoji of the day (issue #20): the same for every visitor on the same
 * Dublin day. The dates and reasons are in days.ts, served as /days.json.
 */

import type { SearchEntry } from '../search/engine';
import type { Day } from './days';

/** "YYYY-MM-DD" in Europe/Dublin for a given instant. */
export function dublinDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Dublin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export interface EotdPick {
  entry: SearchEntry;
  reason: string;
}

/** Without the invisible "show in colour" mark, which is optional. */
export const plain = (emoji: string) => emoji.replaceAll('\ufe0f', '');

/** The emoji for a date like "2026-12-26", and why. */
export function pickEotd(
  entries: SearchEntry[],
  days: Record<string, Day>,
  date: string
): EotdPick | null {
  // A day that moves about, like Easter, is listed with its year.
  const [emoji, reason] = days[date] ?? days[date.slice(5)] ?? [];
  const entry = emoji && entries.find((e) => plain(String(e.emoji)) === plain(emoji));
  return entry && reason ? { entry, reason } : null;
}
