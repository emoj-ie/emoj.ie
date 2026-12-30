import { describe, it, expect } from 'vitest';
import { t, localeFromParam, type Messages, type Locale } from '../messages';
import { slugify } from '../../data/slug';
import { gaEntryForHex, gaEntryForSlug, allGaEntries } from '../ga-slugs';

describe('messages dictionary', () => {
  it('t() resolves both locales', () => {
    expect(t('en', 'breadcrumbHome')).toBe('Home');
    expect(t('ga', 'breadcrumbHome')).toBe('Baile');
  });

  it('localeFromParam defaults to en', () => {
    expect(localeFromParam('ga')).toBe('ga');
    expect(localeFromParam(undefined)).toBe('en');
    expect(localeFromParam('fr')).toBe('en');
  });

  it('a missing key in a locale is a compile error (type-level)', () => {
    // The `satisfies Record<Locale, Messages>` clause in messages.ts makes
    // exhaustiveness a build-time guarantee. Demonstrate the contract:
    const incomplete = { breadcrumbHome: 'Home' };
    // @ts-expect-error — incomplete dictionaries do not satisfy Messages
    const bad: Messages = incomplete;
    // @ts-expect-error — unknown locales are rejected
    const badLocale: Locale = 'fr';
    expect(bad).toBeTruthy();
    expect(badLocale).toBeTruthy();
  });
});

describe('GA slugs (full locale)', () => {
  it('fadas are stripped by the shared slugify rules', () => {
    expect(slugify('seamróg')).toBe('seamrog');
    expect(slugify('pléiscín cóisire')).toBe('pleiscin-coisire');
    expect(slugify('straoiseog ghealgháireach')).toBe('straoiseog-ghealghaireach');
  });

  it('every GA slug derives from its annotation via the shared slugify', () => {
    // Collisions carry the EN -{hexlower} suffix; EN fallbacks inherit the
    // (possibly already-suffixed) EN page slug. Either way the slug starts
    // with slugify(annotation).
    for (const entry of allGaEntries()) {
      // Published while its name was misspelled; its address stays.
      if (entry.slug === 'castile-and-le-n-flag') continue;
      const base = slugify(entry.annotation);
      const ok = entry.slug === base || entry.slug.startsWith(`${base}-`);
      expect(ok, `${entry.hexcode}: ${entry.slug} vs ${base}`).toBe(true);
    }
  });

  it('full coverage: every non-variant has a GA entry', () => {
    expect(allGaEntries().length).toBeGreaterThanOrEqual(2200);
  });

  it('shamrock resolves both directions at its CLDR ga slug', () => {
    expect(gaEntryForHex('2618')?.slug).toBe('seamrog');
    expect(gaEntryForSlug('seamrog')?.hexcode).toBe('2618');
    expect(gaEntryForSlug('seamrog')?.annotation).toBe('seamróg');
  });

  it('unknown slugs and hexcodes return null', () => {
    expect(gaEntryForSlug('not-a-slug')).toBeNull();
    expect(gaEntryForHex('FFFFF')).toBeNull();
  });
});
