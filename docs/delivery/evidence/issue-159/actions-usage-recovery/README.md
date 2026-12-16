# Issue 159 Actions usage recovery

This receipt records local review evidence for the Actions usage read surface. The browser captures below use an explicitly labelled `Demonstration data · browser fixture` with `example/repository`; they contain no live provider response, credential, or owner acceptance.

## Source and limits

- PR #200 source: `f2db77f3b509fbf75b0edc480b7b64c440f704cb`.
- Review candidate: `1e4cffb35dc6ee2bf4bf42a4a18ef83833e868d8`, merging the PR work with `main` at `f79343aaee6643eebc16835cb4780e484a46c046`.
- The feature reads Actions usage through a connected GitHub user grant and labels coverage, source timestamps, and limitations. Billing remains unsupported/unknown; elapsed job intervals, cache bytes, and listed artifact bytes do not imply cost or complete account usage.
- The exact PR run/attempt is inspected only when selected. The source query is bounded to the first 100 jobs or artifacts. Partial, malformed, missing, and unavailable values remain distinct.
- Temporary source failures retain a prior sample only as stale with its original observation times. Permission or account-scope loss clears it; a same-scope permission restoration or explicit retry performs a fresh read. A delayed rejection of an old credential does not revoke a replacement grant.
- Owner-side qualification against the connected application and a real authorized repository remains pending. These screenshots and fixtures are not source acceptance. Keep issue #159 open and PR #200 draft until that qualification is completed.

## Verification

Commands ran in `/home/juan/worktrees/lcc-159-actions-usage`. `npm ci` and `npm run verify` used Node `v24.22.3`, npm `11.19.1`, and the owned mode-0700 temporary directory `/tmp/lcc-159-tests.qQgbkY`. No live provider, shared infrastructure, dispatch, or source write was used.

1. `npm ci` — passed; 461 packages installed and npm reported 0 audit vulnerabilities. The existing Puppeteer install-script approval warning was not changed.
2. Before PR #281 reached `main`, full `npm run verify` stopped at the secret scanner, which reported four redacted history findings. No scanner configuration or allowlist was changed. That result is retained as historical evidence; after merging the reviewed #281 scanner correction, the same full command passed.
3. An intervening Node 24 verification attempt used a private temp directory below a shared cache path whose ancestor was mode 0775. It produced 157/161 Node passes and four temp-parent/identity setup failures. Re-running with the private `/tmp/lcc-159-tests.qQgbkY` directory passed all Node checks; no source or test change was made to address the environment failure.
4. On candidate `1e4cffb35dc6ee2bf4bf42a4a18ef83833e868d8`, `TMPDIR=/tmp/lcc-159-tests.qQgbkY npm run verify` — passed: documentation lint; Node tests 161/161; secret scan over 543 commits/history, index, and worktree; ProductShape validation, integration integrity, and doctor; strict OpenSpec 28/28; product citation verification; ArcShape validation; .NET Release build with 0 warnings/errors; Runtime tests 38/38; Web tests 397/397; browser tests 218/218. ProductShape validation emitted 4 existing impact warnings and citation verification emitted 105 existing stale-citation warnings; neither blocked the command.
5. The focused feature checks and four fixture screenshots were also run before this updated base: Actions usage .NET tests 15/15, focused browser tests 14/14, and visual tests 50/50. The full browser run on the review candidate includes the Actions Usage scenarios and their four viewport/theme variants.
6. Impeccable detector `4.10.0` ran explicitly. It warned that linked `/tokens.css` resolves to missing `src/web/public/tokens.css`, so color/custom-property analysis is incomplete, and reported existing findings in shared app styles and other pages. No unrelated visual styles were changed.
7. The merged #281 main commit's post-merge CI later completed successfully (verify run `49132357053`; foundation run `49132357108`). This local run does not replace owner-side source qualification.

## Fixture screenshots

| Viewport and theme | Capture |
| --- | --- |
| 1440, light | ![Actions Usage browser fixture at desktop width in light theme](actions-usage-1440-light.png) |
| 1440, dark | ![Actions Usage browser fixture at desktop width in dark theme](actions-usage-1440-dark.png) |
| 390, light | ![Actions Usage browser fixture at narrow width in light theme](actions-usage-390-light.png) |
| 390, dark | ![Actions Usage browser fixture at narrow width in dark theme](actions-usage-390-dark.png) |

## Input hashes

The companion `verification.json` records SHA-256 digests for the reviewed source, tests, and fixture captures. In each array item, the path and digest are on separate lines.
