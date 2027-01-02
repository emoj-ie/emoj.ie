/**
 * Per-page lastmod dates derived from page content, not build time.
 *
 * A page's date advances only when its *normalized* HTML changes: hashed
 * asset fingerprints (/_app/immutable/...) and SvelteKit's per-build
 * version stamp are stripped before hashing, so rebuilding the same
 * content — a repeat release, or a change that only touches other pages —
 * leaves its date alone. The route → {hash, date} manifest is committed
 * (site/sitemap-dates.json) and carried forward build to build.
 *
 * Changing normalizeHtml invalidates every stored hash, which would
 * re-date all pages. Migration protocol: build the BASE branch's content
 * and regenerate the manifest there first (its dates carry, since only
 * hashes change), commit that, then apply the content change on top —
 * and verify by hashing the base build under the new rules: only pages
 * the change really touches may differ.
 */
import crypto from 'node:crypto';

/** Render a urlset document for routes with their manifest dates.
 * @param {string[]} routes
 * @param {Record<string, {h: string, d: string}>} dates
 * @param {string} siteUrl
 * @returns {string} */
export function urlset(routes, dates, siteUrl) {
  const urls = routes
    .map((r) => `  <url><loc>${siteUrl}${r}</loc><lastmod>${dates[r].d}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** @param {string} xml @returns {string} */
export function xmlHash(xml) {
  return crypto.createHash('sha256').update(xml).digest('hex').slice(0, 16);
}

/** Strip build-varying strings so the hash tracks content, not builds.
 * @param {string} html
 * @returns {string} */
export function normalizeHtml(html) {
  return html
    .replace(/_app\/immutable\/[^"' )]+/g, '_app/immutable/')
    .replace(/sveltekit_[a-z0-9]+/g, 'sveltekit_')
    .replace(/\bversion\s*:\s*"\d+"/g, 'version:""')
    // The footer's year turns on every page at once each January. Held at
    // the year the stored hashes were made with, so they stay good. Only
    // the footer: a year in the page itself is content.
    .replace(/<p>© \d{4} emoj\.ie<\/p>(?=\s*<\/footer>)/g, '<p>© 2026 emoj.ie</p>')
    // The security policy lists a hash of the start-up script, which
    // holds the version stamp above, so it changes with every build.
    .replace(/'sha256-[A-Za-z0-9+/=]+'/g, "'sha256-'")
    // Hydration scaffolding, never rendered: markers are stripped in
    // place, keeping all text-node spacing — a space beside a marker,
    // between inline elements or inside <pre> is visible content.
    .replace(/<!--.*?-->/gs, '')
    // Whitespace between section-level siblings is structural and never
    // rendered (sections are blocks). Collapsing only these two seams
    // keeps a false {#if} around a <section> from re-dating every page,
    // without touching spacing anywhere visible.
    .replace(/<\/section>\s+<\/article>/g, '</section></article>')
    .replace(/<\/section>\s+<section\b/g, '</section><section');
}

/** @param {string} html @returns {string} */
export function pageHash(html) {
  return crypto.createHash('sha256').update(normalizeHtml(html)).digest('hex').slice(0, 16);
}

/**
 * Carry dates forward: same hash keeps the stored date whatever `today`
 * is; a changed or new hash takes `today`. Routes absent from `hashes`
 * (removed pages) are dropped. Returns a route-sorted manifest.
 * @param {Record<string, {h: string, d: string}>} prev
 * @param {Record<string, string>} hashes
 * @param {string} today
 * @returns {Record<string, {h: string, d: string}>}
 */
export function carryDates(prev, hashes, today) {
  // (also used for the child sitemaps themselves, keyed by their
  // '/sitemap-*.xml' path: a sitemap's date advances when its XML —
  // URL set or any page date — changes, e.g. on a deletion, and never
  // moves backwards the way "newest page date" would.)
  /** @type {Record<string, {h: string, d: string}>} */
  const next = {};
  for (const route of Object.keys(hashes).sort()) {
    const h = hashes[route];
    const old = prev[route];
    next[route] = { h, d: old && old.h === h ? old.d : today };
  }
  return next;
}
