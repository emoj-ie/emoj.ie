import { describe, expect, it } from 'vitest';
import { VERSION_YEARS, versionSlug, versionFromSlug } from '../version-info';

describe('version slug mapping', () => {
  it('maps versions with minors both ways', () => {
    expect(versionSlug('15.1')).toBe('emoji-15-1');
    expect(versionFromSlug('emoji-15-1')).toBe('15.1');
  });

  it('maps .0 versions both ways', () => {
    expect(versionSlug('14.0')).toBe('emoji-14-0');
    expect(versionFromSlug('emoji-14-0')).toBe('14.0');
  });

  it('defaults a missing minor to 0', () => {
    expect(versionSlug('13')).toBe('emoji-13-0');
  });

  it('round-trips every version present in the dataset', async () => {
    const fs = await import('node:fs');
    const records = JSON.parse(
      fs.readFileSync(new URL('../generated/emoji.json', import.meta.url), 'utf8')
    ) as { emojiVersion: string; isVariant: boolean }[];
    const versions = new Set(
      records.filter((r) => !r.isVariant && r.emojiVersion).map((r) => r.emojiVersion)
    );
    expect(versions.size).toBeGreaterThan(10);
    for (const version of versions) {
      expect(versionFromSlug(versionSlug(version))).toBe(version);
      expect(VERSION_YEARS[version], `year missing for ${version}`).toBeDefined();
    }
  });

  it('rejects non-version slugs', () => {
    expect(versionFromSlug('emoji-x-y')).toBeNull();
    expect(versionFromSlug('grinning-face')).toBeNull();
  });
});
