# Issue 159 Actions usage recovery

This receipt records local review evidence for the Actions usage read surface. The browser captures below use an explicitly labelled `Demonstration data · browser fixture` with `example/repository`; they contain no live provider response, credential, or owner acceptance.

## Source and limits

- PR #200 source: `f2db77f3b509fbf75b0edc480b7b64c440f704cb`.
- Integrated review base: `main` at `26ba59eb169312b70a34217062aea91178517288`.
- The feature reads Actions usage through a connected GitHub user grant and labels coverage, source timestamps, and limitations. Billing remains unsupported/unknown; elapsed job intervals, cache bytes, and listed artifact bytes do not imply cost or complete account usage.
- The exact PR run/attempt is inspected only when selected. The source query is bounded to the first 100 jobs or artifacts. Partial, malformed, missing, and unavailable values remain distinct.
- Temporary source failures retain a prior sample only as stale with its original observation times. Permission or account-scope loss clears it; a same-scope permission restoration or explicit retry performs a fresh read. A delayed rejection of an old credential does not revoke a replacement grant.
- Owner-side qualification against the connected application and a real authorized repository remains pending. These screenshots and fixtures are not source acceptance. Keep issue #159 open and PR #200 draft until that qualification is completed.

## Verification

Commands ran in `/home/juan/worktrees/lcc-159-actions-usage`, using the owned mode-0700 temporary directory `/tmp/lcc-159-tests.qQgbkY` where noted. No live provider, shared infrastructure, dispatch, or source write was used.

1. `npm ci` — passed; npm reported 9 dependency audit advisories, left unchanged.
2. `TMPDIR=/tmp/lcc-159-tests.qQgbkY dotnet test tests/SoFa.Web.Tests/SoFa.Web.Tests.csproj --no-restore --filter FullyQualifiedName~ActionsUsageTests` — 15 passed.
3. `TMPDIR=/tmp/lcc-159-tests.qQgbkY npx playwright test tests/browser/actions-usage.spec.mjs` — 14 passed. This includes delayed permission loss, pending-read cancellation, same-scope restoration, transient failure retry, exact-run disclosure, and four viewport/theme variants.
4. `TMPDIR=/tmp/lcc-159-tests.qQgbkY npm run verify` — documentation lint passed; all 161 Node tests passed; the required secret scanner then stopped the sequence after reporting four history findings with redacted diagnostics. No scanner configuration or allowlist was changed. Checks later in the command chain therefore were run separately.
5. `TMPDIR=/tmp/lcc-159-tests.qQgbkY npm run verify:dotnet` — Release build passed; Runtime tests 38/38 and Web tests 397/397 passed (435 total).
6. `TMPDIR=/tmp/lcc-159-tests.qQgbkY npm run test:visual` — 50 passed, including the 4 Actions Usage screenshots.
7. `TMPDIR=/tmp/lcc-159-tests.qQgbkY npm run test:browser` — 218 passed.
8. Product validation, integration integrity, product doctor, strict OpenSpec validation (28/28), product citation verification, and ArcShape link validation exited successfully. Existing ProductShape/citation warnings remain in their outputs (4 impact warnings and 105 stale citations); they were not changed by this work.
9. Impeccable detector `4.10.0` ran explicitly. It warned that the linked `/tokens.css` resolves to a missing `src/web/public/tokens.css`, so color/custom-property analysis is incomplete, and reported existing findings in shared app styles and other pages. No visual style changes were made to address unrelated findings.

## Fixture screenshots

| Viewport and theme | Capture |
| --- | --- |
| 1440, light | ![Actions Usage browser fixture at desktop width in light theme](actions-usage-1440-light.png) |
| 1440, dark | ![Actions Usage browser fixture at desktop width in dark theme](actions-usage-1440-dark.png) |
| 390, light | ![Actions Usage browser fixture at narrow width in light theme](actions-usage-390-light.png) |
| 390, dark | ![Actions Usage browser fixture at narrow width in dark theme](actions-usage-390-dark.png) |

## Input hashes

The companion `verification.json` records SHA-256 digests for the reviewed source, tests, and fixture captures. In each array item, the path and digest are on separate lines.
