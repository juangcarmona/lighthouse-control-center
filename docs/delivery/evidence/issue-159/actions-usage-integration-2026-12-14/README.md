# Issue 159 Actions usage integration evidence

This dated receipt binds local verification and fixture-only browser evidence to source commit `2a310907cd23258a5eb2b106ad4bc68ca86567aa`. The source includes the ordinary merge of reviewed application-identity baseline `380c14b466ab91cd52c3f9caf9c97e819d2c29f4` and the separate ProductShape citation refresh. It contains no Actions usage feature changes after the tested source head.

The repository-owned browser fixture uses `example/repository` and intercepted demo API responses. It performs no connected GitHub or billing reads. Owner qualification against the connected application and a real authorized repository remains pending; this evidence does not establish live usage, cost, complete account coverage, or owner acceptance. Exact-head remote CI for this source is also pending.

## Source and product references

The merge commit uses the requested ordinary merge subject, `chore: merge reviewed application identity baseline`. ProductShape's owner CLI refreshed nine current-owned stale references in the Issue 159 OpenSpec: four references to `FR-PROJECT-HEALTH` and five to `BR-EXPLAINABLE-SIGNALS`. All 13 references in that proposal now verify current. The model was not edited. The repository-wide citation report remains at 96 stale of 399 total; this pre-existing baseline is preserved.

The original PR #200 recovery receipt at `../actions-usage-recovery/` remains unchanged. The source contracts recorded there continue to apply: bounded first-100 job/artifact queries, explicit partial/missing/unavailable states, stale-sample handling, and billing as unknown/unsupported.

## Verification

Commands ran in `/home/juan/worktrees/lcc-159-actions-usage` against the exact source head above, using Node `v24.22.3`, npm `11.19.1`, and mode-0700 temporary root `/tmp/lcc-159-verify.s7rTdd`.

- Focused .NET `IssueContextTests|ActionsUsageTests`: 26/26 passed.
- The first `npm run verify` exited 1 in the Node design-contract test because the existing installed `@juangcarmona/lighthouse-ui` was `0.2.1` while the merged manifest and lock require `0.2.2`. `npm ci` reconciled the local installed graph without source or lock changes; it installed 461 packages and reported zero audit vulnerabilities.
- The subsequent full `npm run verify` passed: documentation lint; Node 162/162; security scan over 580 commits and index/worktree; ProductShape/OpenSpec/ArcShape checks; .NET runtime 38/38 and web 402/402; Playwright 223/223. ProductShape validation had four existing warnings. Citation verification remained 303 current and 96 stale of 399. No skips were reported by the .NET or Playwright runs.
- Explicit `npm run test:visual` passed 50/50 once.
- The verified Impeccable 4.10.0 CLI changed-file scan returned no findings. Its explicit health-page scan exited 2 with an existing 10px “Control Center” text warning and a repeating-gradient advisory; it also reported that `/tokens.css` resolves to absent `src/web/public/tokens.css`, so color/custom-property checks are incomplete. These unrelated findings were recorded, not changed.

Private local logs and their exit codes/digests are listed in `verification.json`; logs remain in the mode-0700 temporary root and are not copied into the repository.

## Fixture captures

The original four full-page captures are preserved in `screens/original-fullpage/`. The browser had scrolled to the Actions panel before those full-page screenshots were taken (scrollY 939 at 1440px and 1823 at 390px), which offset the fixed header in the resulting image. These remain as the unmodified original evidence.

The eight supplemental captures in `screens/supplemental-fullpage-top/` and `screens/supplemental-panel-viewport/` correct the capture position only. The full-page captures reset scroll to `(0, 0)` and wait one animation frame; the viewport captures place the Actions panel in view with the header visible. `capture-metadata.json` records viewport dimensions, scroll positions, and measured header/panel geometry. The coordinating reviewer inspected all eight and confirmed the header and panel were visible, readable, and contained at desktop and narrow widths in light and dark themes. This is fixture review, not maintainer product-visual acceptance.

## Original full-page captures

| Viewport and theme | Capture |
| --- | --- |
| 1440, light | ![Original Actions usage fixture at desktop width in light theme](screens/original-fullpage/actions-usage-1440-light.png) |
| 1440, dark | ![Original Actions usage fixture at desktop width in dark theme](screens/original-fullpage/actions-usage-1440-dark.png) |
| 390, light | ![Original Actions usage fixture at narrow width in light theme](screens/original-fullpage/actions-usage-390-light.png) |
| 390, dark | ![Original Actions usage fixture at narrow width in dark theme](screens/original-fullpage/actions-usage-390-dark.png) |

## Supplemental full-page captures at top

| Viewport and theme | Capture |
| --- | --- |
| 1440, light | ![Actions usage fixture at desktop width in light theme, captured at top](screens/supplemental-fullpage-top/actions-usage-1440-light-top-full.png) |
| 1440, dark | ![Actions usage fixture at desktop width in dark theme, captured at top](screens/supplemental-fullpage-top/actions-usage-1440-dark-top-full.png) |
| 390, light | ![Actions usage fixture at narrow width in light theme, captured at top](screens/supplemental-fullpage-top/actions-usage-390-light-top-full.png) |
| 390, dark | ![Actions usage fixture at narrow width in dark theme, captured at top](screens/supplemental-fullpage-top/actions-usage-390-dark-top-full.png) |

## Supplemental viewport captures with panel in view

| Viewport and theme | Capture |
| --- | --- |
| 1440, light | ![Actions usage panel fixture at desktop width in light theme](screens/supplemental-panel-viewport/actions-usage-1440-light-panel-viewport.png) |
| 1440, dark | ![Actions usage panel fixture at desktop width in dark theme](screens/supplemental-panel-viewport/actions-usage-1440-dark-panel-viewport.png) |
| 390, light | ![Actions usage panel fixture at narrow width in light theme](screens/supplemental-panel-viewport/actions-usage-390-light-panel-viewport.png) |
| 390, dark | ![Actions usage panel fixture at narrow width in dark theme](screens/supplemental-panel-viewport/actions-usage-390-dark-panel-viewport.png) |

`verification.json` records SHA-256 digests for every committed image, the private verification logs, the source and citation commits, and the detector outputs.
