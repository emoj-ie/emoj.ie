# Merge-day runbook

Owner-driven, run on the Dell. Everything here was verified in-container on
2026-12-26; the Dell re-verifies each merge with the local CI harness. The
stack is 21 PRs reviewed to convergence (your ChatGPT passes + in-session
review sweeps), each head validated against the full check battery.

## 0. One-time prep (before the first merge)

```bash
nvm install 26 && nvm use 26        # .nvmrc says 26; engines allow ^24.15.0 || >=26
node --version                       # expect v26.x
git push origin legacy-vanilla-site  # publishes the archive tag (refused from the cloud session)
```

The archive tag points at `a47097ac940f7a29f75dd64654f2429164972586`
(also pinned in README.md, so nothing is lost if the tag push waits).

## 1. Merge order

`#48` is independent (base `main`) — merge it first or last, it doesn't
interact with the stack. The stack itself merges **bottom-up, one PR at a
time**, re-targeting is automatic on GitHub when a base branch merges:

| # | PR | Lands |
|---|----|-------|
| 1 | #49 | Licensing page + footer credit (#6) |
| 2 | #50 | Legacy site decommission (#4) |
| 3 | #51 | lighthouse-budget CI check (#7) |
| 4 | #52 | Data pipeline v2, slugs frozen (#8) |
| 5 | #53 | Prebuilt search index (#10) |
| 6 | #54 | Detail-page enrichment (#12) |
| 7 | #55 | PWA / offline (#11) |
| 8 | #56 | OG images (#13) |
| 9 | #57 | "What's new in Emoji X" pages (#14) |
| 10 | #58 | 404 recovery + sitemap gate (#15) |
| 11 | #59 | Design system (#16) |
| 12 | #60 | Keyboard-first core (#17) |
| 13 | #61 | Semantic search (#18) |
| 14 | #62 | A11y enforcement + SvelteKit 3 (#19) |
| 15 | #63 | Discovery: EOTD, Surprise, collections (#20) |
| 16 | #64 | Builder tray (#21) |
| 17 | #65 | i18n architecture (#22) |
| 18 | #66 | Full Irish locale (#24) |
| 19 | #71 | SEO: keywords, titles, linking (#23) — note: #71 comes before #68 |
| 20 | #68 | Launch playbook (#25) |
| 21 | #69 | Analytics event set (#26) |
| 22 | #70 | Merch pre-gate (#28) |
| 23 | #73 | Zero svelte-check warnings |
| 24 | #74 | Node 26 toolchain |

Squash-merge each (`gh api -X PUT repos/emoj-ie/emoj.ie/pulls/{n}/ccr/auto_merge -f merge_method=squash`
also works per-PR if you want GitHub to merge as checks publish).

## 2. Per-merge verification (Dell)

For each PR, before merging it:

```bash
node utils/ci/run-local-ci.mjs --sha <head-sha> --pr <n> --source <repo-path>
node utils/ci/publish-local-ci.mjs <evidence-dir>   # publishes ai-company/local-ci status
```

The publish gate refuses a manifest missing any required check
(data-validate, links-and-sitemaps, lighthouse-budget, search-index-budget
among them). The Lighthouse LCP number is authoritative on the Dell; the
cloud container showed bimodal noise (~1400 vs ~2080 ms) under load that
was reproduced on an untouched baseline.

Practical shortcut: since each PR was validated at its own head *and* every
later fix was validated at the stack tip, running the full harness once per
merged PR is belt-and-braces; the minimum safe path is harness-verifying
the tip (#74's head) and `#48`'s head, then merging the chain in order.

## 3. Known decisions still open

- **#62 tile semantics**: three options posted on the PR thread (dual
  controls per #19 / activation copies uniformly / keep honest-label
  links, which is what ships). Reply on the thread with your pick; (c)
  needs no code change.
- **Script budget headroom**: home script budget is 71,680 bytes with
  <100 bytes of headroom. Measured 2026-12-26: code-splitting the search
  engine does NOT help (the idle warm-up fetches it inside the Lighthouse
  trace window either way, and splitting adds overhead). Raising the
  budget line in `site/lighthouserc.json` is an owner decision; the
  performance *budget discipline* itself is non-waivable.

## 4. After the last merge

1. `git push origin legacy-vanilla-site` if not done in step 0.
2. Issues: the roadmap issues close via PR keywords on merge (verified:
   every stack PR carries its `Closes #N` — except #70, which deliberately
   does NOT close #28: the merch issue stays open until the ≥10k gate and
   the day-90 review). Tick epic #1 checkboxes as they close. #42–#44 (Dependabot vite/vite-plugin-svelte/typescript)
   are superseded by the stack's own upgrades — close them; #45
   (prettier-plugin-svelte) and parts of #46 may still be relevant —
   rebase or close per taste. #72 ($lib → #lib) was deferred until the
   stack merged; it's now unblocked.
3. Plausible: create the goals listed in `docs/launch/PLAYBOOK.md`
   (copy, search, builder-copy, surprise, pwa-install…) in the dashboard —
   events already fire; goals are dashboard config only.
4. Deploy happens via Pages on merge to main; verify
   https://emoj.ie/ serves the new build (check the footer licensing
   credit and `/ga/` as smoke).
5. Google Search Console: submit the new sitemap index.
6. Launch sequence: `docs/launch/PLAYBOOK.md` — drafts are written;
   fluent-Irish review of the GA posts before r/gaeilge.

## 5. Monitoring note

The cloud session keeps PR subscriptions + a ~4 h check-in cycle and will
answer new review comments autonomously until you stop it.
