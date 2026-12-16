# Published practice SDK adoption and development qualification

This evidence qualifies implementation commit `0d278966874a9251a9ab1d0097c62022e9e912df` (tree `08dd11e5ec4ebbd0b1366fd7fd0ffe43abda7b36`). It adopts the published practice-enforcement and Markdown-discovery corrections. The consumer acceptance matrix below combines existing regressions with the connected-App qualification; issue #179 can close after successful final-head CI and integration.

## Published packages and consumer

Upstream PRs [#807](https://github.com/juangcarmona/lighthouse/pull/807), [#811](https://github.com/juangcarmona/lighthouse/pull/811) and version PR [#809](https://github.com/juangcarmona/lighthouse/pull/809) were merged. [Release run 49838814191](https://github.com/juangcarmona/lighthouse/actions/runs/49838814191) published CLI 0.16.0 and SDK 0.34.1 at `gitHead` `261a479286055bcbd01bcda152f7f57c86f7052f`, tree `54d6d41eca9f9c6f0edc40e2f1890a9dbff1ad60`. UI remains 0.2.2. The canonical npm tarballs were downloaded; registry integrity and critical CLI/SDK source bytes matched the published source. Attestation metadata was recorded, but its signature was not independently verified.

The exact published versions were installed in the isolated consumer worktree. Official `lighthouse upgrade --scope all --apply` and `lighthouse reconcile --scope markdown --apply` completed; a second dry run of both found no unexpected changes. Markdown lint discovered and passed all 615 source Markdown files. Lighthouse verification reported 9 passed, 0 failed, 0 drift, 0 unavailable, 2 unconfigured and 1 not applicable. The 94-file managed inventory and protected harness pin, budgets, models, grants, pauses and retention settings were retained. Expected CLI-owned projections and the existing upgrade record changed; the Markdown adoption record and workflow were added, and the existing Markdown configuration gained discovery globs. After adding E's docs and images, `npm run lint:docs` exited 0 over 616 Markdown files, and `npm run security:check` exited 0 with no leaks; `git diff --check` passed. No source, test, script, infrastructure, package or managed-tree diff was introduced after D.

The full `npm run verify` log contains passing output for 168 Node tests, 34 OpenSpec validation items, Runtime tests (38), web tests (485) and 241 browser tests; the .NET build reported zero warnings and errors. The process exit code was not retained when its terminal session ended, so the aggregate command status is unknown and is not reported as a complete command PASS. This run used private `TMPDIR=/tmp/lcc179.SxT5Hv2J` (mode 0700 under sticky `/tmp`) so child processes inherited a short, private temporary root. Two earlier attempts exposed environment constraints: the configured default temporary parent was group-writable and rejected by the product's safe-temp check; a longer private path exceeded the Unix domain socket path limit. No source or test assertion was changed to accommodate those constraints.

## Candidate-bound development read

The development preview ran application candidate D above with runtime SDK 0.34.1; the qualification verified that the checkout and loaded source matched D. The connected repository read itself assessed `refs/heads/main` at `1441f81d6f2ac50232d4b79104296bcf7c2d38f7`, not a later main revision. The bounded read completed on 2026-12-16 and returned HTTP 200 for session, connected App and practice endpoints. Five configured repositories were fully readable. Keyboard activation with Enter restored focus.

For `tests`, the exact workflow result was run `49701135622`, attempt 1, job `153098500381`, from `.github/workflows/verify.yml`. The assessment returned `met`, `certified: true`, `observationMode: blocking` and verified CI plus merge enforcement. Its reported source includes the exact GitHub Actions run/attempt/job and ruleset API resource [`25811673`](https://api.github.com/repos/juangcarmona/lighthouse-control-center/rulesets/25811673). An independent operator-CLI check corroborated that ruleset as active with no bypass actors and the `verify` integration 15368 in strict mode; that CLI check is not attributed to the connected GitHub App. The other 13 catalog practices were missing, leaving the overall engineering level `Unverified`. A passing test practice does not imply a verified overall engineering level.

The UI reports configured repositories, read-only observations and no overall health score. Anonymous session access returned 401; logout returned 302 and the same session then returned 401. Development qualification does not prove production deployment or broader source coverage. Controlled regressions provide the negative cases below; no failing provider operation or changed real repository policy was manufactured for those cases.

## Consumer acceptance for issue #179

Issue #179 requires truthful consumption of the accepted practice contract, including a real verified gate and missing evidence. It does not require this consumer to install producers for all fourteen practices. Missing observations are an accepted result, not an additional implementation backlog for this issue.

| Criterion | Evidence |
| --- | --- |
| Authoritative, versioned definition and calculation | Published SDK 0.34.1; catalog and level version 1.0.0. `tests/practice-evidence-adoption.test.mjs` verifies the installed reporting contract without activating gates. |
| Numeric repository, exact ref/commit/run/attempt and separate states | `tests/practice-assessment.test.mjs`: “real SDK preserves passing measurements, missing practices and unverified enforcement at the exact retry”, repository-identity mismatch, stale and incomplete-source cases. |
| Honest fleet level and per-gate source links | `tests/browser/health.spec.mjs`: “practice read explains partial levels and exact source attempts without effects”. Unknown enforcement and missing practices preserve Unverified; source calls remain GET-only. |
| Narrow/desktop, light/dark, keyboard and accessibility labels | Four “health visual contract” browser cases include Axe, keyboard activation and overflow assertions. The four real captures below show the same gate meaning. |
| Real verified gate and missing case | The connected-App qualification above reports tests met/certified/blocking and thirteen missing observations at the exact source execution. |
| Changed definition and wrong ref | `tests/practice-assessment.test.mjs`: “SDK rejects wrong refs and changed definitions; duplicate observations do not inflate an assessment”. |
| Excluded applicable production scope | The [upstream evaluator regression](https://github.com/juangcarmona/lighthouse/blob/261a479286055bcbd01bcda152f7f57c86f7052f/src/tests/practice-evaluator.test.mjs) “missing measurements, exclusions, partial collection and skipped tests stay partial” explicitly excludes an applicable module with otherwise complete collection. A replay against the installed SDK confirms that the exclusion makes the practice partial and uncertified. This is separate from the local DAST applicability/exemption test. |
| Retry and expired source | The exact-retry regression above and “expired evidence is unavailable rather than an absent producer” in `tests/practice-assessment.test.mjs`. |

The exclusion replay uses the [original upstream fixture](https://github.com/juangcarmona/lighthouse/blob/261a479286055bcbd01bcda152f7f57c86f7052f/src/tests/fixtures/practice-evidence.mjs), with only its import redirected to the installed package. The applicable `core` scope stays blocking and collection stays complete (`expected = collected = 1`). Adding its explicit exclusion changes tests from `met`/certified to `partial`/uncertified and keeps the level Unverified. The installed evaluator, observation and catalog bytes match upstream `261a479…`; evaluator SHA-256 is `a0dd58af6220edca24e1216efd20a4a9cc8cdaf364c0badab2252c9c0fd9f0b5`. This controlled resolver fixture is not provider acceptance evidence.

These are consumer acceptance results. They neither certify the overall engineering level nor establish production deployment. Final integration still requires successful required CI on the current reviewed head.

## Visual evidence

The four full-page captures were made with scroll position zero and the tests detail expanded. The table gives both viewport and raster dimensions; each viewport has no horizontal overflow.

| View | Capture |
| --- | --- |
| Viewport 1440 × 1000; full-page PNG 1440 × 4728, light | [health-1440x1000-light.png](health-1440x1000-light.png) · SHA-256 `db1317e8133614597bd6ca42d1018886d2aaaa2fe2e93ea6663845c3f5e0257a` |
| Viewport 390 × 844; full-page PNG 390 × 6947, light | [health-390x844-light.png](health-390x844-light.png) · SHA-256 `76a57a87a687dcbaff167770ab9ab7f5cf7cdbe81f601ad925c8ad755c66344a` |
| Viewport 1440 × 1000; full-page PNG 1440 × 4728, dark | [health-1440x1000-dark.png](health-1440x1000-dark.png) · SHA-256 `3877729f796bbc0601aa89bbb75ee1bde2f030e45464b700b553c8d49b965f91` |
| Viewport 390 × 844; full-page PNG 390 × 6947, dark | [health-390x844-dark.png](health-390x844-dark.png) · SHA-256 `558f433497df07cc87618e1c34d297bf5326ae8c78144dcb90662032424b79e3` |

Only these screenshots and this filtered evidence summary are retained in the repository. The raw qualification receipt remains in private evidence storage and is not copied here.
