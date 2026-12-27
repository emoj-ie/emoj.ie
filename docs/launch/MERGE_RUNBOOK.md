# Merge runbook — status and remaining owner steps

**2026-12-26: the merge happened.** With the owner's go-ahead ("if PRs are
reviewed and passed, then merge"), all 25 PRs were merged to `main` from the
cloud session: the 24-PR stack (#49→…→#74, in runbook order) plus #48.
Every PR had converged reviews and a full 17-check local-CI PASS at its
content; main's final tree is byte-identical to the integration tree that
passed svelte-check 494 files 0/0, vitest 155/155, Playwright 137/137, and
the Lighthouse budget.

Mechanics, for the record: #49 squash-merged; that created the classic
stacked-squash conflict on #50, so #50's branch was updated from main
(README resolved to the branch's rewrite) and the rest merged with true
merge commits, which share history and merged conflict-free. #48 conflicted
with the stack in four components; the resolution was built and fully
validated on an integration branch first, then applied to #48's branch.

## Production deploy: DONE (2026-12-27, owner-approved)

Deployed from main `130cbf24` (through #80): exact-main-sha ✓, full
post-merge revalidation ✓, gh-pages-publication ✓ (tip `05ba1add`), and
production verified serving the exact published index.html bytes
(sha256 `92cb7748…`), with llms.txt/llms-full.txt, sitemaps with lastmod,
FAQ/compare pages and `/ga/` all spot-checked live.

For the next release:

```bash
node utils/ci/release-main.mjs --sha <merged-main-sha> --repository emoj-ie/emoj.ie
```

The controller re-validates main post-merge (`run-local-ci.mjs
--post-merge`), publishes only `site/build` + `.nojekyll` to `gh-pages`,
then verifies production serves exactly the published bytes
(production-smoke). **Deploy verification means the controller's
gh-pages-publication and production-smoke checks pass for the merged
SHA** — eyeballing the footer or `/ga/` cannot identify a release.
Running it from a cloud session needs three environment specifics:
`NODE_USE_ENV_PROXY=1` (Node fetch ignores HTTPS_PROXY by default, so
the controller's GitHub API calls 401 without it),
`LOCAL_CI_BROWSERS_PATH` pointed at the pinned Chromium shim (the
download host is blocked), and `emoj.ie` on the environment's allowed
hosts for the smoke (the personal "emoj-ie" environment has it).

## Publishing local-CI statuses (corrected per review)

The publisher takes an explicit manifest flag — it ignores positional
arguments:

```bash
node utils/ci/publish-local-ci.mjs --manifest "$EVIDENCE_DIR/manifest.json"
```

It verifies the manifest, re-hashes every artifact, and posts the
`ai-company/local-ci` status **only to the exact head SHA bound in that
manifest** — one harness run + publish per head you want stamped. There is
no tip-covers-the-stack shortcut.

## Remaining owner steps

1. `git push origin legacy-vanilla-site` — archive tag (points at
   `a47097ac940f7a29f75dd64654f2429164972586`, also pinned in README).
3. Node 26 on the Dell when convenient (`nvm install 26`); engines accept
   24.15+ meanwhile.
4. Issues: `Closes #N` keywords fired on merge for every stack PR except
   #70, which deliberately leaves #28 open (merch ≥10k gate). Tick epic #1
   checkboxes; close superseded Dependabot #42–#44; #45/#46 rebase or close
   per taste. #72 ($lib → #lib) was done and closed via #80.
5. #62 tile-semantics pick (three options on the thread; shipped behavior
   is option c and needs no change).
6. Plausible goals per `docs/launch/PLAYBOOK.md`; Search Console: submit
   `https://emoj.ie/sitemap.xml`; fluent-Irish review; launch sequence.

## Standing facts

- Home script budget 80 KB (`site/lighthouserc.json`). It was 70 KB until
  2026-12-27, a figure picked by the engineer, not the owner, who asked that
  the site never be compromised for it. The limits that visitors feel (LCP,
  blocking time, layout shift, score) are unchanged and are the real budget.
- Container LCP is bimodally noisy (~1400 vs ~2080 ms on identical builds);
  the Dell's numbers are authoritative.
- The cloud session keeps PR subscriptions + a ~4 h check-in cycle and
  answers new reviews autonomously until told to stop.
