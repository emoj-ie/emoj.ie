import { describe, it, expect } from 'vitest';
// The sitemap date logic is build tooling, but its honesty contract —
// an unchanged page never gets a newer lastmod just because the build
// date moved — is a regression we guard like any other.
import { normalizeHtml, pageHash, carryDates } from '../../../../scripts/sitemap-dates.mjs';

// Mirrors the real varying parts of prerendered output: hashed chunk
// paths, the version-derived global name, and the per-build version stamp.
const PAGE = (chunk: string, version: string, body: string) =>
  `<html><head><script src="/_app/immutable/chunks/${chunk}.js"></script>` +
  `<script>const sveltekit_${chunk.toLowerCase()} = { version: "${version}" };</script>` +
  `</head><body>${body}</body></html>`;

describe('normalizeHtml', () => {
  it('strips asset fingerprints and the per-build version stamp', () => {
    expect(normalizeHtml(PAGE('Tajvzt7p', '1798315466363', 'hi'))).toBe(
      normalizeHtml(PAGE('Zq9x1AbC', '1798999999999', 'hi'))
    );
  });

  it('keeps real content differences', () => {
    expect(normalizeHtml(PAGE('a', '1', 'old meaning'))).not.toBe(
      normalizeHtml(PAGE('a', '1', 'new meaning'))
    );
  });
});

describe('carryDates', () => {
  const h1 = pageHash(PAGE('a', '1', 'content'));
  const prev = { '/emoji/shamrock/': { h: h1, d: '2026-12-26' } };

  it('an unchanged page never takes a newer date from a later build', () => {
    // Same content, different chunk hash + build stamp, much later build day.
    const rebuilt = pageHash(PAGE('zz', '99', 'content'));
    expect(rebuilt).toBe(h1);
    const next = carryDates(prev, { '/emoji/shamrock/': rebuilt }, '2027-06-01');
    expect(next['/emoji/shamrock/'].d).toBe('2026-12-26');
  });

  it('a content change takes the build date', () => {
    const changed = pageHash(PAGE('a', '1', 'content v2'));
    const next = carryDates(prev, { '/emoji/shamrock/': changed }, '2027-06-01');
    expect(next['/emoji/shamrock/'].d).toBe('2027-06-01');
  });

  it('new pages take the build date; removed pages are dropped', () => {
    const next = carryDates(prev, { '/compare/': h1 }, '2027-06-01');
    expect(next['/compare/']).toEqual({ h: h1, d: '2027-06-01' });
    expect(next['/emoji/shamrock/']).toBeUndefined();
  });
});
