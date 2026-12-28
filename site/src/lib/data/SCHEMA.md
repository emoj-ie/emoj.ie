# Canonical emoji dataset — `generated/`

`generated/emoji.json` is the single data source the site builds from. It is
**committed** (determinism beats freshness; the GitHub Pages tree stays dumb)
and produced only by `site/data-pipeline/build.mjs` from the pinned,
sha256-verified inputs in `site/data-pipeline/sources.json`.

## Commands

| Command                 | What it does                                                                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run data:build`    | Download/verify inputs into the gitignored `.cache/`, rebuild `generated/`, validate.                                                           |
| `npm run data:validate` | **Offline** structural validation of the committed outputs (this is what the `data-validate` check in `ai-company/local-ci` runs — no network). |
| `npm run data:verify`   | Full drift check: rebuild from pinned inputs into a temp dir and byte-compare against the committed outputs. Needs network on a cold cache.     |
| `npm run data:download` | Just fetch + sha256-verify the inputs.                                                                                                          |

## Inputs (pinned in `sources.json`)

| Source                                                          | What it provides                                                                                                                                                                  | License      |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| OpenMoji `openmoji.json` (npm; 15.1.0 from GitHub)              | The emoji inventory: hexcodes, annotations, groups/subgroups, tags, skin-tone structure, Unicode version, display order                                                           | CC BY-SA 4.0 |
| `cldr-annotations-full` + `cldr-annotations-derived-full` (npm) | `keywords` and `tts` (screen-reader name), joined by codepoints                                                                                                                   | Unicode-3.0  |
| `emojibase-data` (npm)                                          | `emojiVersion`, the three shortcode sets, and any emoji OpenMoji lacks                                                                                                            | MIT          |
| `ucd-full` (npm, UCD 17.0.0)                                    | `DerivedAge` → `unicodeVersion`: max age over the sequence's codepoints. OpenMoji's `unicode` field actually holds the _Emoji_ version (1F600 reads 1, not 6.1), so it is unused. | Unicode-3.0  |

Two OpenMoji releases are read. Unicode emoji come from the current one
(`openmoji`). OpenMoji's own icons (`extras-*`) and the group each published
emoji sits in come from the first one the site was built with
(`openmoji-first`), so no published page disappears when OpenMoji drops an icon
or Unicode regroups an emoji. Emoji newer than the current OpenMoji release are
added from `emojibase-data`, each after the emoji it follows in Unicode's
order; `src/lib/data/tiles.ts` lists them, and the emoj.ie picture is used for
them. When OpenMoji has drawn them, bump its pin, run `import-styles.mjs` and
empty that list (a unit test fails if one is left behind).

A published slug never changes, with one exception: an `extras-*` icon hands
its plain slug to a new Unicode emoji of the same name and takes a hex suffix,
so the address still answers.

Shortcode set mapping (the spec'd `slack.json`/`discord.json` don't exist in
emojibase): `github` ← `github.json`, `slack` ← `iamcal.json` (the Slack set),
`discord` ← `joypixels.json` (the set Discord uses).

Join key: lowercase hexcode **with every `FE0F` stripped** on both sides
(OpenMoji and Emojibase disagree about variation selectors; `hexcode` itself
keeps FE0F exactly as OpenMoji writes it). Shortcode join misses are counted
over Unicode-scoped records only (OpenMoji `extras-*` exist in no Unicode
dataset) and the build fails at ≥ 2%.

## Transforms (part of the frozen-URL contract)

- **Flag prefix strip**: upstream OpenMoji flag annotations read
  `flag: Ascension Island`; the published site's URLs were built from
  annotations without the `flag: ` prefix. `build.mjs` strips it from
  `annotation` and from each `tags` item. Removing this transform would break
  261 published URLs — the slug freeze (below) blocks that.
- **Slug rules** live in `../slug.ts` (NFKD → strip diacritics → lowercase →
  non-alphanumerics→dash; non-variant collisions get `-{hexlower}`), imported
  directly by the pipeline so there is exactly one implementation.

## Record schema (`emoji.json`, sorted by hexcode, stable key order)

```ts
{
  hexcode: string;        // upper, dash-separated, FE0F kept, e.g. "1F9D1-200D-1F373"
  emoji: string;          // the rendered character
  annotation: string;     // OpenMoji (CLDR-derived) name, post-transform
  slug: string;           // frozen page slug for non-variants; raw slug for variants (no page)
  group: string; subgroup: string;
  order: number;          // OpenMoji display order; extras (which OpenMoji leaves
                          // unordered) get 1000000 + their openmoji.json position
  keywords: string[];     // CLDR keywords, lowercase
  tags: string[];         // OpenMoji tags (search input)
  openmojiTags: string[]; // OpenMoji extra tags
  tts: string;            // CLDR screen-reader name ("" when CLDR has none)
  unicodeVersion: string; // real Unicode version: max UCD DerivedAge over the
                          // codepoints (1F600 → "6.1"); "" for extras
  emojiVersion: string;   // from Emojibase, e.g. "12.1"; "" for extras
  shortcodes: { github: string[]; slack: string[]; discord: string[] };
  isVariant: boolean;     // skin-tone / right-facing / gender variants fold into their base page
  baseHex?: string;       // on variants: the base record's hexcode
  skintoneVariants?: string[]; // on any record with tone children (incl. gender-variant bases like "man")
  related: string[];      // non-variants: same subgroup, then ≥2 shared keywords; capped 12; [] on variants
  localized?: { ga?: { annotation: string; keywords: string[]; slug: string } }; // filled by M5 (#24)
}
```

`order`, `tags`, `openmojiTags` are additions to the schema in issue #8: the
site's display order and search index need them (documented here so the
addition is deliberate, not drift).

## Companion files

- `slugs.json` — `hexcode → slug` for every non-variant. **Slugs are frozen
  once published**: `build.mjs` hard-fails if a rebuild would change or drop
  any slug present in the committed file. Changing a slug on purpose requires
  deleting the entry here in the same reviewed PR that adds redirects.
- `search-index.json` — placeholder (`version: 0`) until the #10 indexer
  module lands; nothing may consume it before then.
- `meta.json` — input versions + sha256s, counts, join stats. Carries **no
  wall-clock timestamp** (`sourcesPinnedAt` comes from `sources.json`) so that
  `data:verify`'s byte-comparison holds.
