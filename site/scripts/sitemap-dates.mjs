/**
 * Per-page lastmod dates derived from page content, not build time.
 *
 * A page's date advances only when its *normalized* HTML changes: hashed
 * asset fingerprints (/_app/immutable/...) and SvelteKit's per-build
 * version stamp are stripped before hashing, so rebuilding the same
 * content — a repeat release, or a change that only touches other pages —
 * leaves its date alone. The route → {hash, date} manifest is committed
 * (site/sitemap-dates.json) and carried forward build to build.
 */
import crypto from 'node:crypto';

/** Strip build-varying strings so the hash tracks content, not builds. */
export function normalizeHtml(html) {
  return html
    .replace(/_app\/immutable\/[^"' )]+/g, '_app/immutable/')
    .replace(/sveltekit_[a-z0-9]+/g, 'sveltekit_')
    .replace(/\bversion\s*:\s*"\d+"/g, 'version:""');
}

export function pageHash(html) {
  return crypto.createHash('sha256').update(normalizeHtml(html)).digest('hex').slice(0, 16);
}

/**
 * Carry dates forward: same hash keeps the stored date whatever `today`
 * is; a changed or new hash takes `today`. Routes absent from `hashes`
 * (removed pages) are dropped. Returns a route-sorted manifest.
 */
export function carryDates(prev, hashes, today) {
  const next = {};
  for (const route of Object.keys(hashes).sort()) {
    const h = hashes[route];
    const old = prev[route];
    next[route] = { h, d: old && old.h === h ? old.d : today };
  }
  return next;
}
