/**
 * Post-build llms.txt generation (https://llmstxt.org) for AI-assistant and
 * answer-engine visibility (GEO):
 *   llms.txt      - curated index: what the site is, how its URLs work,
 *                   licensing, locales, key entry points
 *   llms-full.txt - one line per indexable emoji detail page (name, char,
 *                   codepoints, canonical URL), grouped by category
 *   llms-full-ga.txt - the same list with the Irish names and pages
 *
 * Like build-sitemap.mjs it scans the prerendered build/ output, so the
 * published list and the deployed pages can never drift: only emoji whose
 * detail page exists and is indexable are listed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://emoj.ie';
const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(siteDir, 'build');

if (!fs.existsSync(buildDir)) {
  console.error(`Build directory not found: ${buildDir} — run vite build first.`);
  process.exit(1);
}

const NOINDEX_RE = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i;

const dataset = JSON.parse(
  fs.readFileSync(path.join(siteDir, 'src/lib/data/generated/emoji.json'), 'utf8')
);
const meta = JSON.parse(
  fs.readFileSync(path.join(siteDir, 'src/lib/data/generated/meta.json'), 'utf8')
);
const bySlug = new Map(dataset.map((e) => [e.slug, e]));

/** Indexable emoji detail slugs, from the real output. */
function collectEmojiSlugs() {
  const emojiDir = path.join(buildDir, 'emoji');
  const slugs = [];
  for (const entry of fs.readdirSync(emojiDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const indexFile = path.join(emojiDir, entry.name, 'index.html');
    if (!fs.existsSync(indexFile)) continue;
    const html = fs.readFileSync(indexFile, 'utf8');
    if (NOINDEX_RE.test(html)) continue;
    slugs.push(entry.name);
  }
  return slugs.sort();
}

/** Code points of the emitted string itself — the dataset hexcode drops
 * variation selectors on 359 sequences, so it must not be the source. */
function codepoints(emoji) {
  return [...emoji]
    .map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`)
    .join(' ');
}

const slugs = collectEmojiSlugs();
const listed = slugs
  .map((slug) => bySlug.get(slug))
  .filter(Boolean)
  .sort((a, b) => (a.group === b.group ? a.order - b.order : a.group.localeCompare(b.group)));

const groups = [...new Set(listed.map((e) => e.group))];

const GROUP_TITLES = {
  'smileys-emotion': 'Smileys & emotion',
  'people-body': 'People & body',
  'animals-nature': 'Animals & nature',
  'food-drink': 'Food & drink',
  'travel-places': 'Travel & places',
  activities: 'Activities',
  objects: 'Objects',
  symbols: 'Symbols',
  flags: 'Flags',
  component: 'Components',
  'extras-openmoji': 'OpenMoji extras',
  'extras-unicode': 'Unicode extras',
};

const openmojiVersion = meta?.inputs?.openmoji?.version ?? '17.0.0';
const cldrVersion = meta?.inputs?.['cldr-annotations-full']?.version ?? '';

const llms = `# emoj.ie

> The fastest, friendliest emoji reference: search, copy, and explore every
> emoji. ${listed.length} emoji, each with its own page in English and Irish
> (Gaeilge).

Names are emoji short names derived from Unicode CLDR${cldrVersion ? ` v${cldrVersion}` : ''} via
OpenMoji ${openmojiVersion} (lightly normalized; OpenMoji's own extras included);
artwork comes in seven styles: emoj.ie, OpenMoji, Twemoji, Fluent,
Fluent flat, Noto and EmojiTwo. Irish pages use official CLDR ga
annotations where they exist. Details: ${SITE_URL}/about/licensing/

## URL structure

- Emoji detail: ${SITE_URL}/emoji/{slug}/ — name, meaning, codepoints,
  shortcodes (GitHub/Slack/Discord), Unicode/emoji version, related emoji
- Category: ${SITE_URL}/{group}/ and subcategory ${SITE_URL}/{group}/{subgroup}/
- Irish (Gaeilge): every emoji and category has an Irish page under /ga/
  with its own Irish slug (shamrock → ${SITE_URL}/ga/emoji/seamrog/); find
  them via the GA sitemap ${SITE_URL}/sitemap-ga.xml or each EN page's
  hreflang alternate — do not construct /ga/ URLs from EN slugs
- Every category and group on one page: ${SITE_URL}/categories/
- New emoji by Unicode release: ${SITE_URL}/new/
- Curated collections (birthday, Christmas, wedding, St Patrick's Day and
  more): ${SITE_URL}/collections/
- Emoji by colour (red, orange, yellow, green, blue, purple, pink, brown,
  black, white): ${SITE_URL}/emoji-by-colour/{colour}/

## Key pages

- [All emoji, one line each](${SITE_URL}/llms-full.txt): name, character, codepoints, URL
- [The same list in Irish](${SITE_URL}/llms-full-ga.txt)
${groups.map((g) => `- [${GROUP_TITLES[g] ?? g}](${SITE_URL}/${g}/)`).join('\n')}

- [Emoji by colour](${SITE_URL}/emoji-by-colour/)
- [What each emoji means](${SITE_URL}/emoji-meanings/): [faces](${SITE_URL}/emoji-meanings/faces/),
  [hands](${SITE_URL}/emoji-meanings/hands/), [animals](${SITE_URL}/emoji-meanings/animals/),
  [food](${SITE_URL}/emoji-meanings/food/), [flags](${SITE_URL}/emoji-meanings/flags/)
- [What each heart emoji means](${SITE_URL}/heart-emoji-meanings/)
- [Emoji comparisons: which one do I use?](${SITE_URL}/compare/)
- [How to type emoji on any device](${SITE_URL}/how-to-type-emoji/)
- [Emoji combinations to copy](${SITE_URL}/emoji-combinations/): one page a theme, such as
  ${SITE_URL}/emoji-combinations/birthday/ or ${SITE_URL}/emoji-combinations/love/
- [Messages with emoji to copy, in English and Irish](${SITE_URL}/emoji-messages/): such as
  ${SITE_URL}/emoji-messages/new-year/ or ${SITE_URL}/emoji-messages/birthday/
- [Emoji of the day](${SITE_URL}/emoji-of-the-day/): an emoji for every date, and why
- [Combine emoji](${SITE_URL}/combine/): put several in a row, then copy them all or share a link
- [Text faces to copy](${SITE_URL}/text-faces/): ¯\\_(ツ)_/¯ and others
- [Text symbols to copy](${SITE_URL}/text-symbols/): ♥ ★ → ✓

## Machine-readable

- [Sitemap index](${SITE_URL}/sitemap.xml)
- [Search index JSON](${SITE_URL}/search-index.json)
`;

const lines = [];
lines.push(`# emoj.ie — every emoji (${listed.length})`);
lines.push('');
lines.push('Format: {emoji} {short name} | {code points of the emoji string} | {canonical url}');
for (const g of groups) {
  lines.push('');
  lines.push(`## ${GROUP_TITLES[g] ?? g}`);
  lines.push('');
  for (const e of listed.filter((x) => x.group === g)) {
    lines.push(
      `${e.emoji} ${e.annotation} | ${codepoints(e.emoji)} | ${SITE_URL}/emoji/${e.slug}/`
    );
  }
}
lines.push('');

fs.writeFileSync(path.join(buildDir, 'llms.txt'), llms);
fs.writeFileSync(path.join(buildDir, 'llms-full.txt'), lines.join('\n'));

const gaByHex = JSON.parse(
  fs.readFileSync(path.join(siteDir, 'src/lib/data/generated/slugs.ga.json'), 'utf8')
);
const inIrish = listed
  .map((e) => ({ e, ga: gaByHex[e.hexcode] }))
  .filter(({ ga }) => {
    if (!ga) return false;
    const file = path.join(buildDir, 'ga/emoji', ga.slug, 'index.html');
    return fs.existsSync(file) && !NOINDEX_RE.test(fs.readFileSync(file, 'utf8'));
  });
fs.writeFileSync(
  path.join(buildDir, 'llms-full-ga.txt'),
  [
    `# emoj.ie: gach emoji (${inIrish.length})`,
    '',
    'Formáid: {emoji} {ainm} | {códphointí} | {url}',
    '',
    ...inIrish.map(
      ({ e, ga }) =>
        `${e.emoji} ${ga.annotation} | ${codepoints(e.emoji)} | ${SITE_URL}/ga/emoji/${ga.slug}/`
    ),
    '',
  ].join('\n')
);

console.log(`llms: ${listed.length} emoji across ${groups.length} groups (noindex pages excluded)`);

if (listed.length < 1500) {
  console.error('Sanity check failed: expected at least 1500 indexable emoji in llms-full.txt.');
  process.exit(1);
}
