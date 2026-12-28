/**
 * Emoji-version metadata for the "What's new in Emoji X" pages (issue #14).
 * The year map is hand-maintained: after a data refresh introduces a new
 * version, add its year here (the data-refresh runbook's verify step).
 */

/** Approximate release year per Emoji spec version (Unicode TR51; 0.6/0.7
 *  are Emojibase's designations for the pre-TR51 sets standardized with
 *  Unicode 6.0/7.0). */
export const VERSION_YEARS: Readonly<Record<string, number>> = {
  '0.6': 2010,
  '0.7': 2014,
  '1.0': 2015,
  '2.0': 2015,
  '3.0': 2016,
  '4.0': 2016,
  '5.0': 2017,
  '11.0': 2018,
  '12.0': 2019,
  '12.1': 2019,
  '13.0': 2020,
  '13.1': 2020,
  '14.0': 2021,
  '15.0': 2022,
  '15.1': 2023,
  '16.0': 2024,
  '17.0': 2025,
  '18.0': 2026,
};

/** "15.1" → "emoji-15-1"; versions always carry a minor ("14.0" not "14"). */
export function versionSlug(version: string): string {
  const [major, minor = '0'] = version.split('.');
  return `emoji-${major}-${minor}`;
}

/** "emoji-15-1" → "15.1"; null for anything that isn't a version slug. */
export function versionFromSlug(slug: string): string | null {
  const match = /^emoji-(\d+)-(\d+)$/.exec(slug);
  if (!match) return null;
  return `${match[1]}.${match[2]}`;
}

export function versionTitle(version: string): string {
  const year = VERSION_YEARS[version];
  return year
    ? `New emoji in Emoji ${version} (${year}) — full list | emoj.ie`
    : `New emoji in Emoji ${version} — full list | emoj.ie`;
}

export function versionIntro(version: string, count: number): string {
  const year = VERSION_YEARS[version];
  const yearPart = year ? ` in ${year}` : '';
  if (version === '0.6' || version === '0.7') {
    return `${count} emojis from the original pre-standard sets, formalized${yearPart} — the classics that started it all.`;
  }
  return `Emoji ${version} landed${yearPart} with ${count} new emojis. Every one of them is below — tap any to copy it or learn more.`;
}
