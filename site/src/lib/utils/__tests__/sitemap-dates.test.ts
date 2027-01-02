import { describe, it, expect } from 'vitest';
// The sitemap date logic is build tooling, but its honesty contract —
// an unchanged page never gets a newer lastmod just because the build
// date moved — is a regression we guard like any other.
import {
  normalizeHtml,
  pageHash,
  carryDates,
  urlset,
  xmlHash,
} from '../../../../scripts/sitemap-dates.mjs';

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

  it('ignores the per-build script hash in the security policy, not the policy', () => {
    const page = (hash: string, img = "'self'") =>
      `<meta content="script-src 'self' 'sha256-${hash}='; img-src ${img}">`;
    expect(normalizeHtml(page('aB3+/x'))).toBe(normalizeHtml(page('Zz9k')));
    expect(normalizeHtml(page('Zz9k', "'none'"))).not.toBe(normalizeHtml(page('Zz9k')));
  });

  it('ignores the year in the footer, so January does not re-date every page', () => {
    const page = (footer: number, notice = 2026) =>
      PAGE(
        'a',
        '1',
        `<main><p>The emoj.ie style. © ${notice} emoj.ie, all rights reserved.</p>` +
          `<p>© ${notice} emoj.ie</p></main><footer><p>© ${footer} emoj.ie</p></footer>`
      );
    expect(normalizeHtml(page(2027))).toBe(normalizeHtml(page(2026)));
    // The same words on the page itself, as on the licensing page, are content.
    expect(normalizeHtml(page(2027, 2027))).not.toBe(normalizeHtml(page(2027)));
  });

  it('ignores hydration comment markers (a false {#if} must not re-date pages)', () => {
    // A false {#if} around a <section> leaves markers and template
    // whitespace at the structural seam; both normalize away.
    expect(normalizeHtml(PAGE('a', '1', 'x</section> <!--[-1--><!--]--> </article>'))).toBe(
      normalizeHtml(PAGE('a', '1', 'x</section></article>'))
    );
    expect(normalizeHtml(PAGE('a', '1', 'x</section><!--[-1--><!--]--><section id="s">'))).toBe(
      normalizeHtml(PAGE('a', '1', 'x</section><section id="s">'))
    );
  });

  it('keeps visible whitespace: inline separators and preformatted text', () => {
    // A space between inline elements renders; its removal is a change.
    expect(normalizeHtml(PAGE('a', '1', '<a>x</a> <a>y</a>'))).not.toBe(
      normalizeHtml(PAGE('a', '1', '<a>x</a><a>y</a>'))
    );
    // Runs of whitespace in preformatted text are content too.
    expect(normalizeHtml(PAGE('a', '1', '<pre>a  b</pre>'))).not.toBe(
      normalizeHtml(PAGE('a', '1', '<pre>a b</pre>'))
    );
    // A separator NEXT TO a hydration marker is still visible: only the
    // marker goes, the space stays — including beside an EMPTY inline
    // block (a false {#if} between inline elements).
    expect(normalizeHtml(PAGE('a', '1', '<a>Irish</a> <!--[--><a>emoji</a><!--]-->'))).not.toBe(
      normalizeHtml(PAGE('a', '1', '<a>Irish</a><!--[--><a>emoji</a><!--]-->'))
    );
    expect(normalizeHtml(PAGE('a', '1', '<a>Irish</a> <!--[-1--><!--]--><a>emoji</a>'))).not.toBe(
      normalizeHtml(PAGE('a', '1', '<a>Irish</a><!--[-1--><!--]--><a>emoji</a>'))
    );
    expect(normalizeHtml(PAGE('a', '1', '<pre>a  <!--[-->b</pre>'))).not.toBe(
      normalizeHtml(PAGE('a', '1', '<pre>a <!--[-->b</pre>'))
    );
    expect(normalizeHtml(PAGE('a', '1', '<pre>a  <!--[-1--><!--]-->b</pre>'))).not.toBe(
      normalizeHtml(PAGE('a', '1', '<pre>a <!--[-1--><!--]-->b</pre>'))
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

  it('a deletion advances the child sitemap date — never backwards', () => {
    // Child sitemaps are tracked by their own XML hash under a
    // '/sitemap-*.xml' key. Dec 25: the newest URL (dated Dec 24) is
    // removed. "Newest page date" logic would move the index back to
    // Dec 21; XML tracking moves it forward to the deletion day.
    const dates = {
      '/a/': { h: 'ha', d: '2026-12-21' },
      '/b/': { h: 'hb', d: '2026-12-24' },
    };
    const before = urlset(['/a/', '/b/'], dates, 'https://emoj.ie');
    const after = urlset(['/a/'], dates, 'https://emoj.ie');
    expect(after).not.toContain('/b/');
    const prevSm = { '/sitemap-core.xml': { h: xmlHash(before), d: '2026-12-24' } };
    const next = carryDates(prevSm, { '/sitemap-core.xml': xmlHash(after) }, '2026-12-25');
    expect(next['/sitemap-core.xml'].d).toBe('2026-12-25');
    // and an untouched sitemap keeps its date on the same build day
    const same = carryDates(prevSm, { '/sitemap-core.xml': xmlHash(before) }, '2026-12-25');
    expect(same['/sitemap-core.xml'].d).toBe('2026-12-24');
  });

  it('new pages take the build date; removed pages are dropped', () => {
    const next = carryDates(prev, { '/compare/': h1 }, '2027-06-01');
    expect(next['/compare/']).toEqual({ h: h1, d: '2027-06-01' });
    expect(next['/emoji/shamrock/']).toBeUndefined();
  });
});
