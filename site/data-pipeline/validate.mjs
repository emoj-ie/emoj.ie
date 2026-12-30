#!/usr/bin/env node
/**
 * Offline validation of the COMMITTED generated dataset. No network: this is
 * the check `ai-company/local-ci` runs (`data-validate`), so it must hold on
 * a clean checkout with nothing but the repo. The full rebuild-and-diff
 * (`npm run data:verify`) is for when inputs or pipeline code change.
 *
 * Fails loudly with the offending record. Nothing is skipped silently.
 */
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const GENERATED_DIR = path.join(here, '..', 'src', 'lib', 'data', 'generated');

const HEX_RE = /^[0-9A-F]{2,6}(-[0-9A-F]{2,6})*$/;

function fail(message) {
  console.error(`[data-validate] FAIL: ${message}`);
  process.exit(1);
}

const records = JSON.parse(await fsp.readFile(path.join(GENERATED_DIR, 'emoji.json'), 'utf8'));
const searchIndex = JSON.parse(
  await fsp.readFile(path.join(GENERATED_DIR, 'search-index.json'), 'utf8')
);
const slugs = JSON.parse(await fsp.readFile(path.join(GENERATED_DIR, 'slugs.json'), 'utf8'));
const meta = JSON.parse(await fsp.readFile(path.join(GENERATED_DIR, 'meta.json'), 'utf8'));

if (!Array.isArray(records)) fail('emoji.json is not an array');
if (records.length < 3000) fail(`only ${records.length} records — expected ≥ 3000`);

const byHex = new Map();
let previousHex = '';
for (const r of records) {
  const id = r.hexcode || JSON.stringify(r).slice(0, 80);
  for (const field of ['hexcode', 'annotation', 'group', 'subgroup', 'slug']) {
    if (!r[field] || typeof r[field] !== 'string') fail(`${id}: missing/empty ${field}`);
  }
  if (JSON.stringify(r).includes('\uFFFD')) fail(`${id}: unreadable character (U+FFFD)`);
  if (!HEX_RE.test(r.hexcode)) fail(`${id}: hexcode fails ${HEX_RE}`);
  if (byHex.has(r.hexcode)) fail(`${id}: duplicate hexcode`);
  if (
    previousHex &&
    r.hexcode.localeCompare(previousHex, 'en', { sensitivity: 'base', numeric: true }) < 0
  ) {
    fail(`${id}: records not sorted by hexcode (after ${previousHex})`);
  }
  previousHex = r.hexcode;
  byHex.set(r.hexcode, r);
  if (typeof r.isVariant !== 'boolean') fail(`${id}: isVariant not boolean`);
  if (!Array.isArray(r.keywords) || !Array.isArray(r.tags) || !Array.isArray(r.related)) {
    fail(`${id}: keywords/tags/related must be arrays`);
  }
  for (const set of ['github', 'slack', 'discord']) {
    if (!Array.isArray(r.shortcodes?.[set])) fail(`${id}: shortcodes.${set} missing`);
  }
}

const nonVariants = records.filter((r) => !r.isVariant);
if (nonVariants.length < 1800)
  fail(`only ${nonVariants.length} non-variant records — expected ≥ 1800`);

const seenSlugs = new Set();
for (const r of nonVariants) {
  if (seenSlugs.has(r.slug)) fail(`${r.hexcode}: duplicate non-variant slug "${r.slug}"`);
  seenSlugs.add(r.slug);
}

for (const r of records) {
  if (r.isVariant) {
    if (!r.baseHex) fail(`${r.hexcode}: variant without baseHex`);
    if (r.baseHex !== r.hexcode && !byHex.has(r.baseHex)) {
      fail(`${r.hexcode}: baseHex ${r.baseHex} not in dataset`);
    }
  }
  for (const tone of r.skintoneVariants || []) {
    const t = byHex.get(tone);
    if (!t) fail(`${r.hexcode}: skintoneVariants names missing record ${tone}`);
    if (!t.isVariant) fail(`${r.hexcode}: skintoneVariants names non-variant ${tone}`);
  }
  for (const rel of r.related) {
    if (!byHex.has(rel)) fail(`${r.hexcode}: related names missing record ${rel}`);
  }
}

// slugs.json must be exactly the non-variant hex→slug projection.
const slugEntries = Object.entries(slugs);
if (slugEntries.length !== nonVariants.length) {
  fail(
    `slugs.json has ${slugEntries.length} entries, emoji.json has ${nonVariants.length} non-variants`
  );
}
for (const [hex, slug] of slugEntries) {
  const r = byHex.get(hex);
  if (!r) fail(`slugs.json names missing record ${hex}`);
  if (r.isVariant) fail(`slugs.json contains variant ${hex}`);
  if (r.slug !== slug)
    fail(`slugs.json disagrees with emoji.json for ${hex}: "${slug}" vs "${r.slug}"`);
}

// search-index.json: exactly one row per non-variant, slugs agreeing.
if (searchIndex.version !== 3)
  fail(`search-index.json version ${searchIndex.version} — expected 3`);
if (
  !Array.isArray(searchIndex.rows) ||
  !Array.isArray(searchIndex.groups) ||
  !Array.isArray(searchIndex.subgroups)
) {
  fail('search-index.json missing rows/groups/subgroups arrays');
}
if (searchIndex.rows.length !== nonVariants.length) {
  fail(
    `search-index.json has ${searchIndex.rows.length} rows, expected ${nonVariants.length} (one per non-variant)`
  );
}
for (const row of searchIndex.rows) {
  const [slug, , , , groupIndex, hexcode, subgroupIndex] = row;
  const r = byHex.get(hexcode);
  if (!r) fail(`search-index row names missing record ${hexcode}`);
  if (r.slug !== slug)
    fail(`search-index row for ${hexcode} has slug "${slug}", dataset says "${r.slug}"`);
  if (searchIndex.groups[groupIndex] !== r.group) {
    fail(
      `search-index row for ${hexcode} points at group "${searchIndex.groups[groupIndex]}", dataset says "${r.group}"`
    );
  }
  if (searchIndex.subgroups[subgroupIndex] !== (r.subgroup || '')) {
    fail(
      `search-index row for ${hexcode} points at subgroup "${searchIndex.subgroups[subgroupIndex]}", dataset says "${r.subgroup}"`
    );
  }
}

if (meta.counts?.records !== records.length)
  fail(`meta.json counts.records ${meta.counts?.records} ≠ ${records.length}`);
if (meta.counts?.nonVariant !== nonVariants.length) fail(`meta.json counts.nonVariant stale`);
if (!meta.inputs?.openmoji?.version) fail('meta.json names no openmoji version');

console.log(
  `[data-validate] OK: ${records.length} records, ${nonVariants.length} non-variants, ` +
    `${slugEntries.length} frozen slugs, inputs: openmoji ${meta.inputs.openmoji.version}, ` +
    `cldr ${meta.inputs['cldr-annotations-full'].version}, emojibase ${meta.inputs['emojibase-data'].version}`
);
