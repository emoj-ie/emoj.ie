#!/usr/bin/env node
/**
 * Build the canonical emoji dataset (site/src/lib/data/generated/) from the
 * pinned inputs in sources.json. Deterministic: same inputs → same bytes.
 * See site/src/lib/data/SCHEMA.md for the record schema and every transform
 * applied here.
 *
 * Slugs are FROZEN once published: this script hard-fails if a rebuild would
 * change or drop any slug already present in the committed slugs.json.
 */
import { spelled } from './spelling.mjs';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureInputs } from './download.mjs';
import {
  slugify,
  normalizeHex,
  toBaseAnnotationKey,
  isLikelyVariantAnnotation,
  buildSlugMap,
} from '../src/lib/data/slug.ts';
import { buildSearchIndex } from '../src/lib/search/build-index.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUT_DIR = path.join(here, '..', 'src', 'lib', 'data', 'generated');

function compareKeys(a, b) {
  return a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true });
}

function stripFe0f(hexLower) {
  return hexLower
    .split('-')
    .filter((part) => part && part !== 'fe0f')
    .join('-');
}

function charToHexKey(symbol) {
  // Zero-pad to 4 hex digits: record hexcodes are padded ('00A9'), so an
  // unpadded key ('a9') silently loses CLDR enrichment for every emoji
  // below U+1000 (©, ®, the keycaps) in both the EN and GA maps.
  const codepoints = Array.from(String(symbol), (c) =>
    c.codePointAt(0).toString(16).padStart(4, '0')
  );
  return stripFe0f(normalizeHex(codepoints.join('-')));
}

/** "flag: Ascension Island" → "Ascension Island", for annotation and tags.
 *  The published site's URLs were built from flag annotations WITHOUT the
 *  CLDR "flag: " prefix (the pre-pipeline openmoji.json was edited that
 *  way); slugs are frozen, so the transform is now part of the contract. */
function applyFlagTransform(entry) {
  if (!entry.annotation.startsWith('flag: ')) return entry;
  return {
    ...entry,
    annotation: entry.annotation.slice('flag: '.length),
    tags: entry.tags
      ? entry.tags
          .split(',')
          .map((t) => t.trim().replace(/^flag: /, ''))
          .join(', ')
      : entry.tags,
  };
}

function splitList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  return String(value)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

function formatVersion(value) {
  if (value === null || value === undefined || value === '') return '';
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '';
  return Number.isInteger(num) ? `${num}.0` : String(num);
}

function isSkinToneVariant(e) {
  if (e.skintone && String(e.skintone).trim()) return true;
  if (e.skintone_base_hexcode) {
    return normalizeHex(e.skintone_base_hexcode) !== normalizeHex(e.hexcode);
  }
  return false;
}
const isRightFacingVariant = (e) => /\bfacing right\b/i.test(String(e.annotation || ''));
const isGenderVariant = (e) => /^(man|woman)\b/i.test(String(e.annotation || ''));

/**
 * The neutral form a gendered or right-facing emoji belongs to, if there is
 * one. Only a genuine base counts: another gendered form or a skin-tone
 * variant does not, or 💃 and 🕺 each become a variant of the other and both
 * vanish from the site.
 */
function chooseBaseCandidate(candidates) {
  return (
    candidates.find((c) => !isLikelyVariantAnnotation(c.annotation) && !isSkinToneVariant(c.raw)) ??
    null
  );
}

function toShortcodeList(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value.map(String) : [String(value)];
}

/**
 * Emoji in the Unicode list that OpenMoji has not drawn yet, as OpenMoji-style
 * entries. Each sits right after the emoji it follows in Unicode's order.
 */
function newerThanOpenMoji(emojibase, release, { groups, subgroups }) {
  const orders = new Map(
    release.map((e) => [stripFe0f(normalizeHex(e.hexcode)), Number(e.order) || 0])
  );
  const known = new Set(release.map((e) => `${e.group}/${e.subgroups}`));
  const all = emojibase
    .flatMap((e) => [e, ...(e.skins || []).map((skin) => ({ ...skin, base: e.hexcode }))])
    .filter((e) => e.group !== undefined)
    .sort((a, b) => a.order - b.order);
  const added = [];
  let after = 0;
  let step = 0;
  for (const e of all) {
    const order = orders.get(stripFe0f(normalizeHex(e.hexcode)));
    if (order !== undefined) {
      after = order;
      step = 0;
      continue;
    }
    step += 1;
    const [group, subgroup] = [groups[e.group], subgroups[e.subgroup]];
    if (!known.has(`${group}/${subgroup}`)) {
      throw new Error(`${e.hexcode} ${e.label}: no such group ${group}/${subgroup}`);
    }
    added.push({
      emoji: e.emoji,
      hexcode: e.hexcode,
      group,
      subgroups: subgroup,
      annotation: e.label,
      tags: (e.tags || []).join(', '),
      openmoji_tags: '',
      skintone: e.base ? String(e.tone) : '',
      skintone_base_hexcode: e.base ?? '',
      order: after + step / 100,
    });
  }
  return added;
}

/** Serialize a record with a FIXED key order so output is byte-stable. */
const RECORD_KEYS = [
  'hexcode',
  'emoji',
  'annotation',
  'slug',
  'group',
  'subgroup',
  'order',
  'keywords',
  'tags',
  'openmojiTags',
  'tts',
  'unicodeVersion',
  'emojiVersion',
  'shortcodes',
  'isVariant',
  'baseHex',
  'skintoneVariants',
  'related',
];
function serializeRecord(record) {
  const ordered = {};
  for (const key of RECORD_KEYS) {
    if (record[key] !== undefined) ordered[key] = record[key];
  }
  return JSON.stringify(ordered);
}

export async function buildDataset({ outDir = DEFAULT_OUT_DIR, log = console.log } = {}) {
  const { manifest, resolved } = await ensureInputs({ log });

  // Unicode emoji come from the current OpenMoji release. Its own icons (the
  // extras) stay as they were first published, since later releases drop some,
  // and an emoji keeps the group its page was first published under.
  const first = JSON.parse(await fsp.readFile(resolved['openmoji-first'].path, 'utf8')).map(
    (entry, index) => ({ ...spelled(entry), filePosition: index })
  );
  const isExtra = (entry) => entry.group.startsWith('extras-');
  const placed = new Map(first.map((e) => [e.hexcode, { group: e.group, subgroups: e.subgroups }]));
  const release = JSON.parse(
    await fsp.readFile(resolved.openmoji.extracted['package/data/openmoji.json'], 'utf8')
  )
    .filter((entry) => !isExtra(entry))
    .map((entry) => ({ ...spelled(entry), ...placed.get(entry.hexcode) }));
  const extras = first.filter(isExtra);

  // filePosition preserves OpenMoji's array order: extras carry no `order`
  // value, and the published site displays them in file order.
  const cldrFull = JSON.parse(
    await fsp.readFile(
      resolved['cldr-annotations-full'].extracted['package/annotations/en/annotations.json'],
      'utf8'
    )
  ).annotations.annotations;
  const cldrDerived = JSON.parse(
    await fsp.readFile(
      resolved['cldr-annotations-derived-full'].extracted[
        'package/annotationsDerived/en/annotations.json'
      ],
      'utf8'
    )
  ).annotationsDerived.annotations;
  const emojibase = JSON.parse(
    await fsp.readFile(resolved['emojibase-data'].extracted['package/en/data.json'], 'utf8')
  );
  const taxonomy = JSON.parse(
    await fsp.readFile(resolved['emojibase-data'].extracted['package/meta/groups.json'], 'utf8')
  );
  const openmoji = [...release, ...newerThanOpenMoji(emojibase, release, taxonomy), ...extras].map(
    applyFlagTransform
  );
  const shortcodeSets = {
    github: JSON.parse(
      await fsp.readFile(
        resolved['emojibase-data'].extracted['package/en/shortcodes/github.json'],
        'utf8'
      )
    ),
    slack: JSON.parse(
      await fsp.readFile(
        resolved['emojibase-data'].extracted['package/en/shortcodes/iamcal.json'],
        'utf8'
      )
    ),
    discord: JSON.parse(
      await fsp.readFile(
        resolved['emojibase-data'].extracted['package/en/shortcodes/joypixels.json'],
        'utf8'
      )
    ),
  };

  // ---- enrichment lookup tables, all keyed by fe0f-stripped lower hex ----
  const cldrByHex = new Map();
  for (const source of [cldrFull, cldrDerived]) {
    for (const [symbol, record] of Object.entries(source)) {
      const key = charToHexKey(symbol);
      if (!cldrByHex.has(key)) {
        cldrByHex.set(key, {
          keywords: (record.default || []).map((k) => k.toLowerCase()),
          tts: (record.tts || [''])[0] || '',
        });
      }
    }
  }

  // Unicode "age" per codepoint (UCD DerivedAge): the real Unicode version,
  // as opposed to the Emoji spec version. OpenMoji's `unicode` field actually
  // holds the Emoji version (1F600 reads 1, not 6.1), so it is NOT a source
  // for this; a record's Unicode version is the max age of its codepoints.
  const derivedAge = JSON.parse(
    await fsp.readFile(resolved['ucd-full'].extracted['package/DerivedAge.json'], 'utf8')
  )
    .DerivedAge.map(({ range, unicodeVersion }) => ({
      start: parseInt(range[0], 16),
      end: parseInt(range[1] ?? range[0], 16),
      version: unicodeVersion,
    }))
    .sort((x, y) => x.start - y.start);
  function ageOfCodepoint(cp) {
    let lo = 0;
    let hi = derivedAge.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const r = derivedAge[mid];
      if (cp < r.start) hi = mid - 1;
      else if (cp > r.end) lo = mid + 1;
      else return r.version;
    }
    return '';
  }
  // Emoji and Unicode versions have been the same number since 11.0, so a
  // character newer than the UCD release takes its emoji version.
  function unicodeVersionOf(hexcode, emojiVersion) {
    let best = '';
    let bestNum = -1;
    for (const part of hexcode.split('-')) {
      const version = ageOfCodepoint(parseInt(part, 16)) || emojiVersion;
      const num = Number.parseFloat(version);
      if (Number.isFinite(num) && num > bestNum) {
        bestNum = num;
        best = version;
      }
    }
    return best;
  }

  const emojiVersionByHex = new Map();
  for (const entry of emojibase) {
    emojiVersionByHex.set(stripFe0f(normalizeHex(entry.hexcode)), entry.version);
    for (const skin of entry.skins || []) {
      emojiVersionByHex.set(stripFe0f(normalizeHex(skin.hexcode)), skin.version);
    }
  }

  const shortcodesByHex = { github: new Map(), slack: new Map(), discord: new Map() };
  for (const [set, data] of Object.entries(shortcodeSets)) {
    for (const [hex, value] of Object.entries(data)) {
      shortcodesByHex[set].set(stripFe0f(normalizeHex(hex)), toShortcodeList(value));
    }
  }

  // ---- iterate in the site's canonical display order (groups and subgroups
  // sorted with compareKeys, original file order within a subgroup) so that
  // base-candidate resolution matches the published site exactly ----
  const byGroup = new Map();
  for (const e of openmoji) {
    const group = e.group;
    const subgroup = e.subgroups;
    if (!byGroup.has(group)) byGroup.set(group, new Map());
    const subs = byGroup.get(group);
    if (!subs.has(subgroup)) subs.set(subgroup, []);
    subs.get(subgroup).push(e);
  }

  const working = [];
  const annotationLookup = new Map();
  for (const groupKey of [...byGroup.keys()].sort(compareKeys)) {
    const subs = byGroup.get(groupKey);
    for (const subgroupKey of [...subs.keys()].sort(compareKeys)) {
      for (const e of subs.get(subgroupKey)) {
        const hexLower = normalizeHex(e.hexcode);
        const item = {
          raw: e,
          hexLower,
          joinKey: stripFe0f(hexLower),
          annotation: e.annotation || '',
          group: groupKey,
          subgroup: subgroupKey,
          slug: slugify(e.annotation || e.hexcode),
        };
        working.push(item);
        const lookupKey = `${groupKey}::${subgroupKey}::${toBaseAnnotationKey(item.annotation)}`;
        if (!annotationLookup.has(lookupKey)) annotationLookup.set(lookupKey, []);
        annotationLookup.get(lookupKey).push(item);
      }
    }
  }

  // ---- variant classification ----
  for (const item of working) {
    const e = item.raw;
    item.isSkinTone = isSkinToneVariant(e);
    item.isRightFacing = isRightFacingVariant(e);
    item.isGender = isGenderVariant(e);

    let baseHex = '';
    if (item.isSkinTone && e.skintone_base_hexcode) {
      baseHex = normalizeHex(e.skintone_base_hexcode);
    }
    if (!baseHex && (item.isRightFacing || item.isGender)) {
      const key = `${item.group}::${item.subgroup}::${toBaseAnnotationKey(item.annotation)}`;
      const candidates = (annotationLookup.get(key) || []).filter(
        (c) => c.hexLower !== item.hexLower
      );
      const base = chooseBaseCandidate(candidates);
      if (base) baseHex = base.hexLower;
    }
    if (!baseHex) baseHex = item.hexLower;

    item.baseHex = baseHex;
    // Without a base of its own to sit under, an emoji is a base: 👨, 👒 and 💃
    // are what people came for, not variants of something else.
    item.isVariant = baseHex !== item.hexLower || item.isSkinTone;
  }

  // ---- page slugs (non-variants only; collisions get -{hexlower}) ----
  const slugsPath = path.join(outDir, 'slugs.json');
  const previousSlugs = fs.existsSync(slugsPath)
    ? JSON.parse(await fsp.readFile(slugsPath, 'utf8'))
    : {};
  const slugMap = buildSlugMap(working, previousSlugs);

  // ---- skin-tone variant lists on base records ----
  const skintoneVariantsByBase = new Map();
  for (const item of working) {
    if (!item.isSkinTone) continue;
    if (!skintoneVariantsByBase.has(item.baseHex)) skintoneVariantsByBase.set(item.baseHex, []);
    skintoneVariantsByBase.get(item.baseHex).push(item.hexLower.toUpperCase());
  }

  // ---- enrichment joins (miss-rate accounting excludes OpenMoji extras,
  // which by definition exist in no Unicode dataset) ----
  const stats = {
    total: working.length,
    unicodeScoped: 0,
    cldrMisses: 0,
    versionMisses: 0,
    shortcodeMisses: 0,
    extras: 0,
  };
  for (const item of working) {
    const isExtra = item.group.startsWith('extras-');
    if (isExtra) stats.extras += 1;
    else stats.unicodeScoped += 1;

    const cldr = cldrByHex.get(item.joinKey);
    item.keywords = cldr ? cldr.keywords : [];
    item.tts = cldr ? cldr.tts : '';
    if (!cldr && !isExtra) stats.cldrMisses += 1;

    const version = emojiVersionByHex.get(item.joinKey);
    item.emojiVersion = version !== undefined ? formatVersion(version) : '';
    if (version === undefined && !isExtra) stats.versionMisses += 1;

    item.shortcodes = {
      github: shortcodesByHex.github.get(item.joinKey) || [],
      slack: shortcodesByHex.slack.get(item.joinKey) || [],
      discord: shortcodesByHex.discord.get(item.joinKey) || [],
    };
    const anyShortcode =
      item.shortcodes.github.length ||
      item.shortcodes.slack.length ||
      item.shortcodes.discord.length;
    if (!anyShortcode && !isExtra && !item.isVariant) stats.shortcodeMisses += 1;
  }

  // ---- related: same subgroup first, then ≥2 shared keywords; cap 12 ----
  const nonVariants = working.filter((i) => !i.isVariant);
  const keywordIndex = new Map();
  for (const item of nonVariants) {
    for (const kw of new Set([...item.keywords])) {
      if (!keywordIndex.has(kw)) keywordIndex.set(kw, []);
      keywordIndex.get(kw).push(item);
    }
  }
  for (const item of working) {
    if (item.isVariant) {
      item.related = [];
      continue;
    }
    const related = [];
    const seen = new Set([item.hexLower]);
    for (const other of nonVariants) {
      if (related.length >= 12) break;
      if (other.group !== item.group || other.subgroup !== item.subgroup) continue;
      if (seen.has(other.hexLower)) continue;
      seen.add(other.hexLower);
      related.push(other.hexLower.toUpperCase());
    }
    if (related.length < 12) {
      const shareCounts = new Map();
      for (const kw of new Set(item.keywords)) {
        for (const other of keywordIndex.get(kw) || []) {
          if (seen.has(other.hexLower)) continue;
          shareCounts.set(other, (shareCounts.get(other) || 0) + 1);
        }
      }
      const byShare = [...shareCounts.entries()]
        .filter(([, count]) => count >= 2)
        .sort((a, b) => b[1] - a[1] || compareKeys(a[0].hexLower, b[0].hexLower));
      for (const [other] of byShare) {
        if (related.length >= 12) break;
        seen.add(other.hexLower);
        related.push(other.hexLower.toUpperCase());
      }
    }
    item.related = related;
  }

  // ---- canonical records, sorted by hexcode ----
  const records = working
    .map((item) => {
      const e = item.raw;
      const record = {
        hexcode: item.hexLower.toUpperCase(),
        emoji: e.emoji || '',
        annotation: item.annotation,
        slug: slugMap.get(item.hexLower) || item.slug,
        group: item.group,
        subgroup: item.subgroup,
        // Synthetic order for records OpenMoji leaves unordered (extras):
        // 1000000 + original file position, documented in SCHEMA.md.
        order:
          Number.isFinite(Number(e.order)) && e.order !== ''
            ? Number(e.order)
            : 1000000 + e.filePosition,
        keywords: item.keywords,
        tags: splitList(e.tags),
        openmojiTags: splitList(e.openmoji_tags),
        tts: item.tts,
        // '' for OpenMoji extras: their private-use codepoints carry a
        // meaningless age of 1.1.
        unicodeVersion: item.group.startsWith('extras-')
          ? ''
          : unicodeVersionOf(item.hexLower, item.emojiVersion),
        emojiVersion: item.emojiVersion,
        shortcodes: item.shortcodes,
        isVariant: item.isVariant,
        related: item.related,
      };
      if (item.isVariant) record.baseHex = item.baseHex.toUpperCase();
      // A record that has tone children carries the list even when it is
      // itself a variant (e.g. "man" is a gender variant whose tones hang off
      // it) — consumers classify skin-tone variants by inverting these lists.
      const tones = skintoneVariantsByBase.get(item.hexLower);
      if (tones) record.skintoneVariants = [...tones].sort(compareKeys);
      return record;
    })
    .sort((a, b) => compareKeys(a.hexcode, b.hexcode));

  // ---- slug freeze ----
  const slugs = {};
  for (const record of records) {
    if (!record.isVariant) slugs[record.hexcode] = record.slug;
  }
  // An icon of OpenMoji's own may hand its address to a real emoji of the same
  // name; the address still answers. Nothing else may move.
  const groupOf = new Map(records.map((r) => [r.hexcode, r.group]));
  function brokenSlugs(previous, next) {
    const owner = new Map(Object.entries(next).map(([hex, slug]) => [slug, hex]));
    const isExtra = (hex) => (groupOf.get(hex) ?? 'extras-').startsWith('extras-');
    return Object.entries(previous)
      .filter(([hex, slug]) => next[hex] !== slug)
      .filter(([hex, slug]) => !(isExtra(hex) && owner.has(slug) && !isExtra(owner.get(slug))))
      .map(([hex, slug]) => `${hex}: "${slug}" → ${next[hex] ? `"${next[hex]}"` : 'GONE'}`);
  }
  {
    const broken = brokenSlugs(previousSlugs, slugs);
    if (broken.length > 0) {
      throw new Error(
        `SLUG FREEZE VIOLATION — published URLs would change or vanish (${broken.length}):\n` +
          broken.slice(0, 20).join('\n') +
          (broken.length > 20 ? `\n… and ${broken.length - 20} more` : '')
      );
    }
  }

  // ---- write outputs (bytes must be identical run-to-run) ----
  fs.mkdirSync(outDir, { recursive: true });
  const emojiJson = `[\n${records.map(serializeRecord).join(',\n')}\n]\n`;
  await fsp.writeFile(path.join(outDir, 'emoji.json'), emojiJson);
  await fsp.writeFile(
    slugsPath,
    JSON.stringify(
      Object.fromEntries(Object.entries(slugs).sort(([a], [b]) => compareKeys(a, b))),
      null,
      1
    ) + '\n'
  );
  // Compact search index (issue #10): one row per non-variant, built by the
  // shared indexer module so build-time and query-time tokenization agree.
  await fsp.writeFile(
    path.join(outDir, 'search-index.json'),
    JSON.stringify(buildSearchIndex(records)) + '\n'
  );

  // ---- Gach emoji as Gaeilge (issue #24; scales the #22 smoke slice) ----
  // Irish names and keywords from CLDR ga (full + derived, so ZWJ
  // sequences are covered). GA slugs via the same slugify rules (NFKD
  // strips the fadas); where CLDR has no ga annotation the EN slug is the
  // fallback. Collisions get the same -{hexlower} suffix rule as EN.
  // Frozen once published, like EN.
  const cldrGaByHex = new Map();
  for (const file of [
    ['cldr-annotations-full', 'package/annotations/ga/annotations.json'],
    ['cldr-annotations-derived-full', 'package/annotationsDerived/ga/annotations.json'],
  ]) {
    const parsed = JSON.parse(await fsp.readFile(resolved[file[0]].extracted[file[1]], 'utf8'));
    const anns = (parsed.annotations ?? parsed.annotationsDerived).annotations;
    for (const [symbol, record] of Object.entries(anns)) {
      const key = charToHexKey(symbol);
      if (!cldrGaByHex.has(key)) {
        cldrGaByHex.set(key, {
          keywords: record.default || [],
          tts: (record.tts || [''])[0] || '',
        });
      }
    }
  }

  // Names CLDR does not have, for OpenMoji's own drawings and plain symbols.
  // They change what a page says and never its address.
  const ownGa = JSON.parse(await fsp.readFile(path.join(here, 'names-ga.json'), 'utf8'));

  const gaBase = [];
  let gaFallbacks = 0;
  for (const record of records) {
    if (record.isVariant) continue;
    const ga = cldrGaByHex.get(stripFe0f(normalizeHex(record.hexcode)));
    const tts = ga?.tts || '';
    if (!tts) gaFallbacks += 1;
    gaBase.push({
      hexcode: record.hexcode,
      hexLower: record.hexcode.toLowerCase(),
      group: record.group,
      isVariant: false,
      slug: tts ? slugify(tts) : record.slug,
      annotation: tts || ownGa[record.hexcode] || record.annotation,
      keywords: ga?.keywords ?? [],
      fallback: !tts,
    });
  }
  const gaPath = path.join(outDir, 'slugs.ga.json');
  const previousGa = fs.existsSync(gaPath)
    ? Object.fromEntries(
        Object.entries(JSON.parse(await fsp.readFile(gaPath, 'utf8'))).map(([hex, g]) => [
          hex,
          g.slug,
        ])
      )
    : {};
  const gaSlugMap = buildSlugMap(gaBase, previousGa);
  const gaSlugs = {};
  for (const g of gaBase) {
    const slug = gaSlugMap.get(g.hexLower);
    gaSlugs[g.hexcode] = { slug, annotation: g.annotation, keywords: g.keywords };
  }
  const gaCoverage = ((gaBase.length - gaFallbacks) / gaBase.length) * 100;
  console.log(
    `[data] ga locale: ${gaBase.length - gaFallbacks} CLDR ga slugs, ` +
      `${gaFallbacks} EN fallbacks (${gaCoverage.toFixed(1)}% coverage)`
  );
  if (gaFallbacks / gaBase.length >= 0.25) {
    throw new Error(
      `GA coverage regression: ${gaFallbacks}/${gaBase.length} EN fallbacks (budget < 25%)`
    );
  }
  {
    const next = Object.fromEntries(Object.entries(gaSlugs).map(([hex, g]) => [hex, g.slug]));
    const gaBroken = brokenSlugs(previousGa, next);
    if (gaBroken.length > 0) {
      throw new Error(
        `GA SLUG FREEZE VIOLATION — published /ga/ URLs would change (${gaBroken.length}):\n` +
          gaBroken.slice(0, 20).join('\n')
      );
    }
  }
  await fsp.writeFile(
    gaPath,
    JSON.stringify(
      Object.fromEntries(Object.entries(gaSlugs).sort(([a], [b]) => compareKeys(a, b))),
      null,
      1
    ) + '\n'
  );

  // GA search index (issue #24): same compact format, GA annotation +
  // GA keywords as tokens. Concept membership still comes from the EN
  // record (the include/exclude rules are documented against EN keywords);
  // only the trigger words are Irish.
  const gaRecords = records.map((r) => {
    if (r.isVariant) return r;
    const ga = gaSlugs[r.hexcode];
    const cldrGa = cldrGaByHex.get(stripFe0f(normalizeHex(r.hexcode)));
    return {
      ...r,
      slug: ga.slug,
      annotation: ga.annotation,
      // Found by the English name too, as when it was the only one.
      keywords: cldrGa?.keywords ?? (ownGa[r.hexcode] ? [r.annotation] : []),
      tags: [],
      openmojiTags: [],
    };
  });
  await fsp.writeFile(
    path.join(outDir, 'search-index.ga.json'),
    JSON.stringify(buildSearchIndex(gaRecords, { locale: 'ga', conceptSource: records })) + '\n'
  );

  const meta = {
    schemaVersion: 1,
    // Deliberately no wall-clock timestamp: `npm run data:verify` requires the
    // build to be byte-deterministic, so the date comes from sources.json.
    sourcesPinnedAt: manifest.pinnedAt,
    inputs: Object.fromEntries(
      Object.entries(manifest.sources).map(([name, s]) => [
        name,
        { version: s.version, sha256: s.sha256 },
      ])
    ),
    counts: {
      records: records.length,
      nonVariant: records.filter((r) => !r.isVariant).length,
      variants: records.filter((r) => r.isVariant).length,
      extras: stats.extras,
    },
    joinStats: stats,
  };
  await fsp.writeFile(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 1) + '\n');

  const missRate = stats.shortcodeMisses / Math.max(1, stats.unicodeScoped);
  log(
    `[data] ${records.length} records (${meta.counts.nonVariant} base, ${meta.counts.variants} variants, ${stats.extras} extras)`
  );
  log(
    `[data] join misses (Unicode-scoped): cldr ${stats.cldrMisses}, version ${stats.versionMisses}, shortcodes ${stats.shortcodeMisses} (${(missRate * 100).toFixed(2)}%)`
  );
  if (missRate >= 0.02) {
    throw new Error(
      `shortcode join miss rate ${(missRate * 100).toFixed(2)}% is over the 2% budget — the FE0F normalization is probably broken`
    );
  }
  return { records, meta, outDir };
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const outDirArg = process.argv.indexOf('--out');
  buildDataset(outDirArg > -1 ? { outDir: path.resolve(process.argv[outDirArg + 1]) } : {}).catch(
    (err) => {
      console.error(err.message);
      process.exit(1);
    }
  );
}
