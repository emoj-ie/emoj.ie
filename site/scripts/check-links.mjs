/**
 * Internal link and asset check over the prerendered build/ output.
 *
 * Scans every index.html for same-origin href/src references and verifies
 * each resolves to a real file in the build directory (directories must
 * contain index.html). External URLs (CDN images, fonts, analytics) are
 * skipped — CI must not depend on third-party availability.
 *
 * Also cross-checks the sitemaps: every sitemap URL must exist in the
 * build output.
 *
 * Exits non-zero listing every broken reference.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(siteDir, 'build');

if (!fs.existsSync(buildDir)) {
  console.error(`Build directory not found: ${buildDir} — run npm run build first.`);
  process.exit(1);
}

const ATTR_RE = /(?:href|src)=["']([^"']+)["']/g;

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* htmlFiles(full);
    } else if (entry.name.endsWith('.html')) {
      yield full;
    }
  }
}

function targetExists(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (clean === '' || clean === '/') return fs.existsSync(path.join(buildDir, 'index.html'));
  const full = path.join(buildDir, clean);
  if (fs.existsSync(full)) {
    return fs.statSync(full).isDirectory() ? fs.existsSync(path.join(full, 'index.html')) : true;
  }
  // Directory reference without trailing slash
  return fs.existsSync(path.join(buildDir, clean, 'index.html'));
}

/** An old address that only sends you on to the new one. */
const forwards = (html) => /http-equiv="refresh"/.test(html);

const broken = [];
let checked = 0;

for (const file of htmlFiles(buildDir)) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(buildDir, file);
  for (const match of html.matchAll(ATTR_RE)) {
    const url = match[1];
    if (!url.startsWith('/') || url.startsWith('//')) continue; // external, fragment, data:
    checked += 1;
    if (!targetExists(url)) {
      broken.push(`${rel}: ${url}`);
    }
  }
}

// Manifest drift gate: build-sitemap.mjs rewrites sitemap-dates.json from
// the built pages. If that differs from the committed copy, a content
// change landed without its regenerated manifest — later clean builds
// (CI checks out fresh; publication copies only build/) would re-date the
// changed pages with each build's own day. Rebuild and commit the file.
try {
  execSync('git diff --quiet -- sitemap-dates.json', { cwd: siteDir });
} catch {
  broken.push(
    'sitemap-dates.json is stale: run the build and commit the regenerated file with your change'
  );
}

// Sitemap cross-check: every listed URL must exist in the build output.
for (const sitemap of ['sitemap-core.xml', 'sitemap-emoji.xml', 'sitemap-ga.xml']) {
  const file = path.join(buildDir, sitemap);
  if (!fs.existsSync(file)) {
    broken.push(`missing sitemap: ${sitemap}`);
    continue;
  }
  const xml = fs.readFileSync(file, 'utf8');
  for (const match of xml.matchAll(/<loc>https:\/\/emoj\.ie([^<]*)<\/loc>/g)) {
    checked += 1;
    if (!targetExists(match[1])) {
      broken.push(`${sitemap}: ${match[1]}`);
    }
  }
}

// Reverse drift check: every indexable page in the build must be listed in
// exactly the sitemaps (noindex pages and the 404 fallback stay out). Zero
// drift in either direction.
const sitemapUrls = new Set();
for (const sitemap of ['sitemap-core.xml', 'sitemap-emoji.xml', 'sitemap-ga.xml']) {
  const file = path.join(buildDir, sitemap);
  if (!fs.existsSync(file)) continue;
  for (const match of fs
    .readFileSync(file, 'utf8')
    .matchAll(/<loc>https:\/\/emoj\.ie([^<]*)<\/loc>/g)) {
    sitemapUrls.add(match[1]);
  }
}
for (const file of htmlFiles(buildDir)) {
  if (path.basename(file) !== 'index.html') continue; // 404.html etc.
  const rel = path.relative(buildDir, path.dirname(file)).split(path.sep).join('/');
  const normalized = rel === '' ? '/' : '/' + rel + '/';
  const html = fs.readFileSync(file, 'utf8');
  const noindex = /<meta name="robots" content="noindex/.test(html) || forwards(html);
  checked += 1;
  if (noindex && sitemapUrls.has(normalized)) {
    broken.push(`sitemap lists noindex page: ${normalized}`);
  } else if (!noindex && !sitemapUrls.has(normalized)) {
    broken.push(`indexable page missing from sitemaps: ${normalized}`);
  }
}

// ---- hreflang reciprocity (issue #22) ----
// Every page that declares locale alternates must: point hreflang="en" and
// "ga" at pages that exist, have x-default equal to the en URL, and be
// referenced back by its counterpart. One-way hreflang is ignored by
// search engines, so drift here silently wastes the GA pages.
let hreflangPages = 0;
const altRe = /<link rel="alternate" hreflang="([a-z-]+)" href="https:\/\/emoj\.ie([^"]*)"\/?>/g;
const altsByPage = new Map();
for (const file of htmlFiles(buildDir)) {
  if (path.basename(file) !== 'index.html') continue;
  const rel = path.relative(buildDir, path.dirname(file)).split(path.sep).join('/');
  const normalized = rel === '' ? '/' : '/' + rel + '/';
  const html = fs.readFileSync(file, 'utf8');
  const alts = {};
  for (const m of html.matchAll(altRe)) alts[m[1]] = m[2];
  if (Object.keys(alts).length > 0) altsByPage.set(normalized, alts);
}
for (const [pageUrl, alts] of altsByPage) {
  hreflangPages += 1;
  if (!alts.en || !alts.ga || !alts['x-default']) {
    broken.push(`hreflang incomplete on ${pageUrl}: ${JSON.stringify(alts)}`);
    continue;
  }
  if (alts['x-default'] !== alts.en) {
    broken.push(`hreflang x-default must equal en on ${pageUrl}`);
  }
  if (alts.en !== pageUrl && alts.ga !== pageUrl) {
    broken.push(`hreflang on ${pageUrl} does not include the page itself`);
  }
  for (const lang of ['en', 'ga']) {
    const target = alts[lang];
    const targetFile = path.join(buildDir, target.replace(/\/$/, ''), 'index.html');
    if (!fs.existsSync(targetFile)) {
      broken.push(`hreflang ${lang} on ${pageUrl} points at missing page ${target}`);
      continue;
    }
    const counterpart = altsByPage.get(target);
    if (!counterpart || counterpart.en !== alts.en || counterpart.ga !== alts.ga) {
      broken.push(`hreflang not reciprocal: ${pageUrl} <-> ${target}`);
    }
  }
}

// ---- title discipline (issue #23) ----
// Indexable pages: titles must be unique (truncation used to collide long
// annotation families) and at most 65 visible characters. Emoji and other
// pictographic characters are excluded from the length count: search
// engines measure pixels and render them tiny; they exist in the title for
// uniqueness and SERP recognition.
let titledPages = 0;
const seenTitles = new Map();
const EMOJI_STRIP_RE =
  /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}\u{E0000}-\u{E007F}\u{1F3FB}-\u{1F3FF}]/gu;
for (const file of htmlFiles(buildDir)) {
  if (path.basename(file) !== 'index.html') continue;
  const rel = path.relative(buildDir, path.dirname(file)).split(path.sep).join('/');
  const normalized = rel === '' ? '/' : '/' + rel + '/';
  const html = fs.readFileSync(file, 'utf8');
  if (/<meta name="robots" content="noindex/.test(html) || forwards(html)) continue;
  const m = html.match(/<title>([^<]*)<\/title>/);
  if (!m) {
    broken.push(`missing <title> on ${normalized}`);
    continue;
  }
  const title = m[1]
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");
  titledPages += 1;
  const visible = title.replace(EMOJI_STRIP_RE, '').replace(/\s+/g, ' ').trim();
  if (visible.length > 65) {
    broken.push(`title ${visible.length} chars (> 65) on ${normalized}: ${visible}`);
  }
  if (seenTitles.has(title)) {
    broken.push(`duplicate title on ${normalized} and ${seenTitles.get(title)}: ${title}`);
  } else {
    seenTitles.set(title, normalized);
  }
}

if (broken.length > 0) {
  console.error(`Broken internal references (${broken.length}):`);
  for (const line of broken.slice(0, 50)) console.error(`  ${line}`);
  if (broken.length > 50) console.error(`  ...and ${broken.length - 50} more`);
  process.exit(1);
}

console.log(
  `link check: ${checked} internal references OK, ${hreflangPages} hreflang pages reciprocal, ${titledPages} titles unique and within budget, 0 broken`
);
