# emoj.ie

The fastest, friendliest emoji utility: search, copy, and explore every emoji — fully static, prerendered, no server.

## Repository layout

| Path | What it is |
| --- | --- |
| `site/` | **The application**: SvelteKit 2 + Svelte 5, `@sveltejs/adapter-static`, fully prerendered. |
| `assets/emoji/base/` | Committed OpenMoji SVGs served as `/assets/emoji/base/{HEX}.svg`. |
| `site/data-pipeline/` | **The data pipeline**: pinned, sha256-verified inputs (OpenMoji, CLDR, Emojibase) → the committed canonical dataset in `site/src/lib/data/generated/`. See `site/src/lib/data/SCHEMA.md`. |
| `utils/ci/` | **Local CI and release tooling** — see `utils/ci/README.md`. No GitHub-hosted CI exists by policy (`.github/workflows/README.md`). |
| `tests/` | Tests for the repo tooling itself (`npm test` at the root). The app's tests live in `site/tests` and `site/src/**/*.test.ts`. |
| `docs/`, `.planning/` | Operating model, strategy and planning documents. |
| `press-kit/` | Logo and brand assets. |

The pre-SvelteKit site (vanilla-JS generator and the later Astro migration) was removed; it is fully recoverable at commit [`a47097ac`](https://github.com/emoj-ie/emoj.ie/commit/a47097ac940f7a29f75dd64654f2429164972586) (also tagged `legacy-vanilla-site` where tags are published — restoration verified: `git worktree add <dir> a47097ac` yields the complete legacy tree, CNAME included).

## Getting started

```bash
cd site
npm ci
npm run dev        # dev server
npm run build      # full static build into site/build (copies emoji assets, builds sitemaps)
npm run preview    # serve the build with GitHub Pages semantics
npm run test       # vitest unit suite
npm run test:e2e   # Playwright against the built output
npm run check      # svelte-check
npm run lighthouse # performance-budget gate against the built output (run build first)
```

Root conveniences: `npm run dev` / `npm run build` forward to `site/`. Data commands (run in `site/`): `npm run data:build` rebuilds the canonical dataset from the pinned inputs; `npm run data:validate` checks the committed dataset offline; `npm run data:verify` proves it matches a fresh pinned build byte-for-byte.

## CI and releases

Nothing builds or deploys on GitHub-hosted runners — the hosted-job budget is zero, enforced by the `no-hosted-ci` check. Validation runs on project hardware via `node utils/ci/run-local-ci.mjs` and is published as the required `ai-company/local-ci` status; releases rebuild the approved `main` SHA and publish `site/build` to the `gh-pages` branch (`utils/ci/release-main.mjs`). Full contract: `utils/ci/README.md`.

## 📜 Licensing

Several licenses apply to this repository and the published site — they are not interchangeable:

- **Emoji artwork — [OpenMoji](https://openmoji.org), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).** Attribution is a license requirement: every page of the site credits OpenMoji and links the license in the footer, and `/about/licensing/` carries the full notices. ShareAlike means anything derived from this artwork (images, cards, merchandise) carries CC BY-SA 4.0 too.
- **emoj.ie emoji style — `assets/emoji/emojie/`, © 2026 emoj.ie, all rights reserved, under the [emoj.ie Emoji Licence](assets/emoji/emojie/LICENSE.txt).** Free for personal, non-commercial use; anything else needs written permission. The MIT license does not cover it.
- **Other emoji styles** — each folder in `assets/emoji/` carries its own `LICENSE.txt`.
- **Emoji names, keywords and groupings — [Unicode CLDR](https://cldr.unicode.org), [Unicode License V3](https://www.unicode.org/license.txt).**
- **Site code — MIT** (see [`LICENSE`](LICENSE)). The MIT license covers the code only, never the artwork or data above.

**Hard rule for contributors: platform-vendor emoji artwork (Apple, Samsung, WhatsApp, Google, etc.) is copyrighted and unlicensed to this project. It must never be committed to this repository or appear in the site, social/OG images, or any derived asset. Platform differences are described in text only.**
