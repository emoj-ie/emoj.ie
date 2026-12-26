# emoj.ie launch playbook

Two waves, seven channels. Every number below is from local CI on the day of
writing (2026-12-26): **4,781 prerendered pages**, EN search index **70 KB
gzipped** (budget ≤150 KB, CI-gated), GA index 72 KB, Lighthouse performance
≥0.95 / LCP ≤1.8 s on throttled mobile enforced on every merge, offline PWA,
**2,371 Irish-language pages**. Refresh them from `run-local-ci.mjs` output
before posting — stale numbers on HN get caught.

**Rules (non-negotiable):** every post discloses it's the maker posting. No
astroturfing, no sockpuppet replies, no vote begging. Respond to every
substantive comment within 24 h for the first 3 days (owner + agent share
this). If someone asks about load: the site is static on GitHub Pages behind
Fastly — an HN hug of death is a non-event; say exactly that, with the CI
budget as proof we thought about it.

**Demo capture:** `assets/demo-copy-flow.webm` (0.35 MB, 1200×750) — open →
type "shamrock" → Enter → "Copied ☘️!" toast. Re-record after visual changes
with the script at the bottom of this file.

---

## Wave 1 — dev/utility (after M3 ✅; gate: Plausible goals verified)

### 1. Hacker News — Show HN

- **Owner actions:** post from own HN account; stay reachable for 3 h after.
- **Best window:** Tue–Thu, 14:00–16:00 UTC (morning US).
- **Title:** `Show HN: Emoj.ie – keyboard-first emoji copying, static and offline`
- **URL:** `https://emoj.ie/`
- **First comment (post immediately, from the same account):**

> Maker here. I wanted copying an emoji to be: open tab, type, Enter, done —
> faster than the OS picker and with real information when you want it
> (codepoints, shortcodes, version history, every name in Irish).
>
> The whole thing is static: SvelteKit prerenders ~4,800 pages (including
> 2,371 as Gaeilge — the full Unicode CLDR Irish dataset, which as far as I
> can tell no emoji site has shipped before). Search runs client-side against
> a 70 KB gzipped prebuilt index, so there's no network round-trip per
> keystroke, and it works offline as a PWA. Artwork is OpenMoji (CC BY-SA
> 4.0) — deliberately no Apple/Google sprites, so everything is actually
> redistributable.
>
> CI fails any merge that drops Lighthouse performance below 0.95, LCP above
> 1.8 s on throttled mobile, or the search index above 150 KB. The budget is
> the feature; happy to go into how the data pipeline freezes URLs so
> Unicode updates can't break old links.

- **Metric:** day-1 uniques; `referrer=news.ycombinator.com` in Plausible.

### 2. Reddit — r/sveltejs and r/webdev (two posts, different emphasis)

- **Owner actions:** post from own Reddit account; check both subs'
  self-promo rules the same day (they drift); space the two posts ≥1 day apart.

**r/sveltejs title:** `emoj.ie — SvelteKit static at ~4,800 prerendered pages (full emoji reference, EN + Irish)`

> Maker post. Some SvelteKit-specific notes from building it:
>
> - One optional-param route tree (`[[lang=locale]]`) serves English
>   unprefixed and Irish under `/ga/` — 4,781 pages prerendered in ~20 s.
> - `adapter-static` + a tiny service worker gives a full offline PWA; the
>   search index is prebuilt at data-pipeline time (70 KB gz) so the search
>   island hydrates with zero API.
> - CI runs Lighthouse on every merge and fails under perf 0.95 / LCP 1.8 s.
>   Budgets-as-tests changed how we design features: the emoji-of-the-day
>   module literally moved below the fold because LCP said so.
>
> Happy to answer anything about the setup. Site: https://emoj.ie/

**r/webdev title:** `We gave our emoji site a CI-enforced performance budget — here's what it vetoed`

> Maker post. emoj.ie is a static emoji reference (copy, meanings, codes,
> full Irish translations). The interesting part isn't emoji — it's that
> Lighthouse runs in CI with hard failure thresholds (perf ≥0.95, LCP ≤1.8 s
> throttled mobile, 150 KB search-index cap), and that budget has vetoed
> real features: a discovery module above the fold (became the LCP element —
> moved below the grid), a hero image fetched after hydration (now a
> prerendered preload tag), copy-format options that wanted a JS framework's
> worth of UI. Ask me anything about running budgets as merge gates.
> Site: https://emoj.ie/

- **Metric:** referral uniques per sub (Plausible referrer split).

### 3. dev.to / personal blog cross-post

- **Owner actions:** publish on dev.to (canonical → blog if one exists).
- **Title:** `A performance budget that can say no: building emoj.ie`
- **Draft:** expand the r/webdev post into long form with these sections —
  (1) the premise: OS pickers are slow, emoji sites are heavy; (2) the
  architecture: data pipeline → frozen slugs → prebuilt index → prerender;
  (3) the budget as merge gate, with the three veto stories told properly
  and the lighthouserc numbers inline; (4) the Irish dataset: what CLDR
  ships, the 77.6% coverage number, slug collision handling; (5) what we'd
  do differently. Pull real code snippets from `lighthouserc.json` and
  `data-pipeline/build.mjs`. Target 1,500–2,000 words. End with the repo
  being closed-source but the techniques being free.
- **Metric:** search + referral traffic over 30 days.

### 4. X / Bluesky / Mastodon

- **Owner actions:** post natively on each (no cross-post links between
  them); attach `assets/demo-copy-flow.webm` (convert to MP4 for X:
  `ffmpeg -i demo-copy-flow.webm -c:v libx264 -crf 23 demo.mp4`).
- **Copy (all three, it fits everywhere):**

> open, type, Enter. Copied. That's the whole app.
>
> emoj.ie — keyboard-first emoji copying. Static, offline-capable, every
> emoji with meanings + codes, agus gach ceann as Gaeilge freisin ☘️
>
> https://emoj.ie

- **Metric:** link clicks (per-platform cards + Plausible referrers).

---

## Wave 2 — Irish (after M5; gate: /ga/ merged to production + GSC indexing started)

### 5. Reddit — r/gaeilge (in Irish) and r/ireland (in English)

- **Owner actions:** post from own account; r/ireland is strict on
  self-promo — use the Saturday free-for-all thread if the mods bounce a
  standalone post.

**r/gaeilge title:** `Gach emoji inbhrabhsáilte as Gaeilge — ainmneacha oifigiúla CLDR ar ~78% acu`

> Is mise a rinne é seo. Tá gach emoji — 2,232 acu — inbhrabhsáilte ar
> emoj.ie/ga/, agus ainm oifigiúil Gaeilge ó shonraí CLDR Unicode ar ~78%
> acu (an tacar céanna a úsáideann Apple agus Google don Ghaeilge ar na
> gutháin). Brúigh ceann ar bith le cóipeáil é.
>
> Le bheith macánta faoi na foinsí: is ó CLDR na hainmneacha (clúdach
> ~78%; ainmneacha Béarla fós ar an gcuid eile go dtí go líonfar an bhearna).
> Má fheiceann tú ainm atá mícheart nó aisteach, abair liom — is féidir é
> a cheartú go tapa.
>
> https://emoj.ie/ga/

**r/ireland title:** `Every emoji, browsable as Gaeilge — emoj.ie (a .ie that does what it says)`

> Maker here. emoj.ie is a fast emoji copying site, and the bit this sub
> might enjoy: all 2,232 emoji are browsable as Gaeilge at emoj.ie/ga/,
> and about 78% carry their official Irish-language name from Unicode's
> CLDR data — seamróg, croí dearg, féinín agus eile (the rest keep their
> English names until the gap closes). One tap copies. Feedback on the
> Irish very welcome.

- **Metric:** `/ga/` uniques (Plausible page filter).

### 6. Irish-language orgs — pitch email

- **Owner actions:** send from own address to Conradh na Gaeilge,
  PEIG.ie, and the Tuairisc.ie tip line; personalize the first line per
  recipient. **The agent must never send this.**
- **Subject:** `Gach emoji as Gaeilge — acmhainn nua saor in aisce`
- **Body:**

> A chairde,
>
> Táim tar éis suíomh beag a thógáil a d'fhéadfadh a bheith úsáideach do
> bhur bpobal: tá gach emoji (2,232 acu) le fáil ag emoj.ie/ga/, agus
> ainm oifigiúil Gaeilge ó shonraí CLDR Unicode ar thart ar 78% acu —
> seamróg ☘️, croí dearg ❤️, féinín 🤳 agus eile (ainmneacha Béarla ar an
> gcuid eile go fóill). Cóipeáil le tapáil amháin, oibríonn sé as líne,
> agus tá sé saor in aisce gan fógraí.
>
> Más fiú libh é a lua le bhur lucht leanúna, bheinn buíoch. Agus má tá
> Gaeilgeoir agaibh a bhfuil locht le fáil ar aon ainm, is mór agam an
> ceartúchán — tá na sonraí á gcothabháil go gníomhach.
>
> Le meas,
> [ainm an úinéara]

- **Metric:** any coverage or backlink (check Plausible + GSC links report).

### 7. Irish tech communities

- **Owner actions:** share in Irish Tech Slack/Discord communities and
  Dublin-area meetup newsletters the owner already belongs to (join first,
  lurk, don't drive-by).
- **Copy:** the r/sveltejs post, with this lead bolted on:

> A `.ie` that earns the TLD: emoj.ie serves every emoji with an Irish
> page (official CLDR Irish names for ~78% — 2,371 Irish pages,
> prerendered). Built in
> Dublin [adjust if untrue], static on GitHub Pages, CI-enforced Lighthouse
> budget. Notes on how it's built below — feedback welcome on both the
> engineering and the Gaeilge.

- **Metric:** referral uniques per community.

---

## Pre-flight checklist

- [ ] **Owner:** Plausible referrer goals verified firing (analytics issue) — hard gate for Wave 1.
- [ ] **Owner:** production release run (`release-main.mjs`) with all stacked PRs merged; spot-check https://emoj.ie/ and /ga/.
- [ ] Agent: refresh all numbers in this file from the latest CI run.
- [ ] Agent: re-record demo if the header/search visuals changed.
- [ ] **Owner:** convert webm → mp4 for X; check file <3 MB.
- [ ] **Owner:** read each draft aloud, edit tone to taste, then post.
- [ ] Both: calendar hold for comment duty, 3 days per wave.

## Results table (fill within 14 days of each post)

| channel | date posted | uniques d1 | uniques d7 | notes |
| --- | --- | --- | --- | --- |
| HN Show HN | | | | |
| r/sveltejs | | | | |
| r/webdev | | | | |
| dev.to | | | | |
| X | | | | |
| Bluesky | | | | |
| Mastodon | | | | |
| r/gaeilge | | | | |
| r/ireland | | | | |
| org emails | | | | |
| tech communities | | | | |

## Demo capture script

Run from `site/` with the preview server up (`npx vite preview --port 4173`):

```js
// record-demo.mjs — node record-demo.mjs; video lands in ./video/
import { chromium } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1200, height: 750 },
  recordVideo: { dir: 'video', size: { width: 1200, height: 750 } },
  permissions: ['clipboard-read', 'clipboard-write'],
});
const page = await ctx.newPage();
await page.goto('http://localhost:4173/');
await page.waitForTimeout(900);
const input = page.locator('.header-search input');
await input.click();
await page.waitForTimeout(400);
await input.pressSequentially('shamrock', { delay: 110 });
await page.waitForTimeout(700);
await page.keyboard.press('Enter');
await page.waitForTimeout(1600);
await ctx.close();
await browser.close();
```
