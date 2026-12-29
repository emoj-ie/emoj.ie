/**
 * Post-build sitemap generation. Scans the prerendered output in build/
 * and emits:
 *   sitemap-core.xml  - home, category, and subgroup index routes
 *   sitemap-emoji.xml - emoji detail routes
 *   sitemap.xml       - sitemap index referencing both
 *
 * Pages whose HTML carries <meta name="robots" content="noindex..."> are
 * excluded (component-group and variant pages). Scanning the real output
 * guarantees the sitemap and the deployed pages can never drift.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageHash, carryDates, urlset, xmlHash } from './sitemap-dates.mjs';

const SITE_URL = 'https://emoj.ie';
const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(siteDir, 'build');

if (!fs.existsSync(buildDir)) {
  console.error(`Build directory not found: ${buildDir} — run vite build first.`);
  process.exit(1);
}

const NOINDEX_RE = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i;

/** Recursively collect route paths for every index.html under dir. */
function collectRoutes(dir, prefix = '/') {
  const routes = [];
  const indexFile = path.join(dir, 'index.html');
  if (fs.existsSync(indexFile)) {
    const html = fs.readFileSync(indexFile, 'utf8');
    // Pages that only send you on to another are not listed either.
    if (!NOINDEX_RE.test(html) && !/http-equiv="refresh"/.test(html)) {
      routes.push(prefix);
    }
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name === '_app' || entry.name === 'assets') continue;
    routes.push(...collectRoutes(path.join(dir, entry.name), `${prefix}${entry.name}/`));
  }
  return routes;
}

const allRoutes = collectRoutes(buildDir).sort();
// GA pages (issue #24) get their own sitemap so GSC reports the Irish tree
// separately; hreflang on the pages ties the pairs together.
const gaRoutes = allRoutes.filter((r) => r.startsWith('/ga/'));
const emojiRoutes = allRoutes.filter((r) => r.startsWith('/emoji/'));
const coreRoutes = allRoutes.filter((r) => !r.startsWith('/emoji/') && !r.startsWith('/ga/'));

// Per-page lastmod: a page's date advances only when its normalized HTML
// content actually changed since the committed manifest (see
// sitemap-dates.mjs). A repeat release or a sitemap-only change leaves
// unchanged pages' dates alone.
const manifestPath = path.join(siteDir, 'sitemap-dates.json');
const prevDates = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {};
const today = new Date().toISOString().slice(0, 10);
const hashes = {};
for (const r of allRoutes) {
  hashes[r] = pageHash(fs.readFileSync(path.join(buildDir, r.slice(1), 'index.html'), 'utf8'));
}
const pageDates = carryDates(
  Object.fromEntries(Object.entries(prevDates).filter(([k]) => !k.endsWith('.xml'))),
  hashes,
  today
);

// The index's lastmod is when each child sitemap's XML last changed —
// any URL added, removed or re-dated — tracked by hashing the XML itself
// so a deletion advances the date instead of moving it backwards.
const coreXml = urlset(coreRoutes, pageDates, SITE_URL);
const emojiXml = urlset(emojiRoutes, pageDates, SITE_URL);
const gaXml = urlset(gaRoutes, pageDates, SITE_URL);
const sitemapDates = carryDates(
  Object.fromEntries(Object.entries(prevDates).filter(([k]) => k.endsWith('.xml'))),
  {
    '/sitemap-core.xml': xmlHash(coreXml),
    '/sitemap-emoji.xml': xmlHash(emojiXml),
    '/sitemap-ga.xml': xmlHash(gaXml),
  },
  today
);
const dates = { ...pageDates, ...sitemapDates };
// Persist so the next build can tell changed from unchanged. This file is
// committed alongside content changes — check-links.mjs fails when the
// committed copy does not match what the build produced.
fs.writeFileSync(manifestPath, JSON.stringify(dates, null, 0) + '\n');

const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE_URL}/sitemap-core.xml</loc><lastmod>${dates['/sitemap-core.xml'].d}</lastmod></sitemap>
  <sitemap><loc>${SITE_URL}/sitemap-emoji.xml</loc><lastmod>${dates['/sitemap-emoji.xml'].d}</lastmod></sitemap>
  <sitemap><loc>${SITE_URL}/sitemap-ga.xml</loc><lastmod>${dates['/sitemap-ga.xml'].d}</lastmod></sitemap>
</sitemapindex>
`;

fs.writeFileSync(path.join(buildDir, 'sitemap-core.xml'), coreXml);
fs.writeFileSync(path.join(buildDir, 'sitemap-emoji.xml'), emojiXml);
fs.writeFileSync(path.join(buildDir, 'sitemap-ga.xml'), gaXml);
fs.writeFileSync(path.join(buildDir, 'sitemap.xml'), sitemapIndex);

console.log(
  `sitemaps: ${coreRoutes.length} core routes, ${emojiRoutes.length} emoji routes, ${gaRoutes.length} ga routes (noindex pages excluded)`
);

if (gaRoutes.length < 1500) {
  console.error('Sanity check failed: expected at least 1500 indexable /ga/ routes.');
  process.exit(1);
}

if (emojiRoutes.length < 1500) {
  console.error('Sanity check failed: expected at least 1500 indexable emoji routes.');
  process.exit(1);
}
