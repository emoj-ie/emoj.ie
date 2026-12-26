# Merch pre-gate pack (issue #28)

**Status: pre-gate.** The setup gate (≥10,000 monthly uniques, trailing 30
days, canonical in #26) has NOT been crossed. This document is the allowed
zero-spend work: designs, partner scorecard, indicative economics. No store,
no supplier accounts, no spend.

## The line — 7 mockups in `designs/`

Every name is the **official Unicode CLDR Irish annotation**, verified
against `slugs.ga.json` (the same data the site serves) — that fidelity is
the product. Early drafts used dictionary words ("grá", "ádh"); the real
CLDR names won: *croí glas*, *seamair Mhuire*.

| file | design | name source |
| --- | --- | --- |
| `seamrog.svg` | ☘️ + "seamróg" (hero SKU) | CLDR 2618 |
| `croi-glas.svg` | 💚 + "croí glas" | CLDR 1F49A |
| `seamair-mhuire.svg` | 🍀 + "seamair Mhuire" | CLDR 1F340 |
| `feinin.svg` | 🤳 + "féinín" | CLDR 1F933 |
| `tine.svg` | 🔥 + "tine" | CLDR 1F525 |
| `aimsir-na-heireann.svg` | 2×2 weather set: scamall, scamall le fearthainn, ceo, bogha báistí | CLDR; title editorial |
| `gach-emoji-as-gaeilge.svg` | typographic hero + emoji row + emoj.ie/ga | — |

**Licensing (absolute):** artwork is **Twemoji 15.0.0 (CC BY 4.0)**, pulled
from the pinned `@twemoji/svg@15.0.0` npm package — never OpenMoji (ShareAlike
would capture the products), never Apple/Google/Samsung/WhatsApp. Every
mockup already carries the attribution line in the print margin:
`Emoji art: Twemoji · CC BY 4.0` plus `Ainm: Unicode CLDR`. The same text
block goes on every product listing page (see Attribution blocks below).

**Before production:** text must be converted to outlined paths (mockups use
font-family references); print at 300 DPI from the 1200×1600 masters
(30×40 cm area).

**Owner action:** pick the launch set (5 of 7 recommended: seamróg,
croí glas, aimsir na hÉireann, gach-emoji, féinín) and record the pick in a
comment on #28.

## Partner scorecard

Criteria in order from #28: (1) production in Ireland, else EU; (2) garment
quality; (3) Shopify auto-fulfil; (4) unit economics at ~€25 tee retail.
Scores 1–5 per criterion, filled from public information on 2026-12-26;
⚠️ marks entries that need the owner's live-dashboard/RFQ confirmation —
public price pages hide EUR base costs behind accounts, and an RFQ is
outreach, which is owner-only.

| partner | produced in | quality | Shopify | economics | notes |
| --- | --- | --- | --- | --- | --- |
| Irish screen-print shop (pre-printed small run) | **Ireland (5)** | screen print on named blanks — choose Stanley/Stella (4–5) | manual fulfil only (2) — owner ships | ⚠️ RFQ; guide: small-run screen ~€9–14/shirt + €25–50/colour setup; inventory risk | strongest story ("printed in Ireland"); worst ops: holds stock, ships by hand. Viable for a one-off launch drop, not steady state |
| **Gelato** | **EU-local routing (4)** — prints in the buyer's region, incl. UK/EU sites | Econscious / organic range (4) | native app, auto-fulfil (5) | ⚠️ dashboard check; US classic tee base ≈ $6.96 as a proxy; organic higher | best blend of EU production + zero-ops; per-destination pricing must be pulled from the dashboard |
| **Printful** | Riga, Latvia (3) | Stanley/Stella organic range (5) | native app, auto-fulfil (5) | ⚠️ dashboard check; US classic base ≈ $8.95 proxy; EU fixed EUR pricing exists; EU shipping ≈ $4.79 first item (third-party table) | the quality benchmark (Stanley/Stella SASU/5001G); single-site EU fulfilment |

**Recommendation (pre-gate, to confirm with live quotes):** launch on
**Gelato or Printful with a Stanley/Stella-grade organic tee** for
auto-fulfil, and reserve the Irish screen-print shop for a limited
"printed in Ireland" drop of the seamróg hero once the store proves demand.
"Printed in Ireland wins ties" holds — but only the pre-printed-run model
offers it today, and inventory + hand-shipping is the wrong first step for a
gate-triggered experiment. Revisit if an Irish DTG-with-API shop surfaces.

## Indicative unit economics (€25 tee; ⚠️ all COGS need live quotes)

| item | POD (Gelato/Printful est.) | Irish pre-print run of 50 |
| --- | --- | --- |
| blank + print | €11–14 (organic, EU) | €9–14 + setup amortised ≈ €1–3 |
| shipping (IE/EU) | €4–5 (charged to buyer at cost) | €5–7 An Post + materials |
| Shopify Basic | €1–2/unit at low volume (€27/mo ÷ sales) | same |
| VAT (23% IE, in retail) | ≈ €4.67 of the €25 | same |
| **margin/unit** | **≈ €4–8** | **≈ €3–9, before unsold stock risk** |

At the kill-or-grow threshold (20 sales/90 days) POD yields ~€80–160 total —
this line is a brand artefact and theme showcase first, a business only if
it clearly outruns the gate. The numbers say: do not pre-buy stock.

## Gates (canonical wording)

- **Setup gate:** ≥10,000 monthly uniques (trailing 30 days, Plausible,
  per #26) before any store/supplier account/spend.
- **Kill-or-grow:** <20 sales in the first 90 days after launch → shut the
  store, keep the designs. Decision recorded as a day-90 comment on #28.

## Attribution blocks (paste onto every listing + garment margin)

> Emoji artwork: **Twemoji** by Twitter and contributors, licensed
> **CC BY 4.0** (creativecommons.org/licenses/by/4.0). Modified: recoloured
> composition and layout by emoj.ie.
>
> Irish emoji names: **Unicode CLDR** data, used under the Unicode License.

On-garment short form (already in the mockup margins):
`Emoji art: Twemoji · CC BY 4.0 — Ainm: Unicode CLDR`

## 90-day results table (fill after launch)

| week | sessions → store | orders | revenue | notes |
| --- | --- | --- | --- | --- |
| 1–13 | | | | |
| **total vs gate (20)** | | | | kill or grow: ____ |

## Sources consulted (2026-12-26)

- [Gelato POD pricing guide (2026)](https://ecommerce-platforms.com/articles/gelato-print-on-demand-pricing) — base-cost volatility, US proxy prices
- [Gelato Econscious organic range](https://www.gelato.com/print-on-demand/econscious)
- [Printful pricing help](https://help.printful.com/hc/en-us/articles/360014068839-How-does-Printful-pricing-work-) — fixed EUR pricing per region
- [Printful organic tee 5001G](https://www.printful.com/custom/mens/t-shirts/unisex-organic-cotton-tee-as-colour-5001g)
- [Printful EU shipping table (third-party)](https://printify.com/shipping-rates/printful)
- Screen-print small-run guides: [Vistaprint](https://www.vistaprint.com/hub/tshirt-printing-cost/), [RushOrderTees](https://www.rushordertees.com/blog/how-much-custom-t-shirts-cost/) — setup-fee and per-shirt ranges (USD, used as rough euro guide)
