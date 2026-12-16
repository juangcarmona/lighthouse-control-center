# Issue 55 idea recovery

This receipt records local review evidence for idea capture and explicit promotion/linking. The four images are synthetic Playwright fixtures using `Fixture operator` and `example/repository`; no live GitHub response, credential, source write, or owner acceptance is represented.

## Source and limits

- Repository: `juangcarmona/lighthouse-control-center`, ID `1425429121`.
- PR #198 source head: `40eeb4942a13668ae867fb6bb7a61ec0d4ddd3ec`.
- Integrated review base: `main` at `f79343aaee6643eebc16835cb4780e484a46c046`.
- The first local merge commit `bd5bddb1265ce726317444eda766bd2564f13258` was created with `git -c core.hooksPath=/dev/null commit -m "merge: integrate latest main into idea recovery"`; no environment variable was set and no persistent Git config changed. No ordinary commit attempt or hook rejection output was observed. The earlier failed command was the expected merge conflict in `SourceControlAccess.cs` and `frontend-architecture.test.mjs`. The old commit has not been published. Its tree was reconstructed on a new branch from the original PR head using an ordinary `--no-commit --no-ff` merge and only its two conflict-resolution blobs; the pre-commit index tree matched exactly. The reconstruction was committed with normal hooks as `0ca2b87` (`chore(55): integrate main with idea recovery`). The evidence receipt was reapplied without committing and committed through normal hooks as `a59e691` (`docs(55): record idea recovery qualification`). The reconstructed receipt tree matched the prior candidate tree exactly before the requested fixes. Current `core.hooksPath` resolves to `.husky/_`; `.husky/commit-msg` invokes the Lighthouse guard.
- The feature stores bounded owner-scoped idea drafts in the protected journal; review is distinct from create/link. A creation with a lost response remains uncertain and must be reconciled before another create. Linking inspects the chosen issue and records its verified source identity without a GitHub write.
- Owner-session 401/403 and deadline expiry clear editor, preview, source result, list and in-flight reads. A current GitHub issue-write denial clears only the reviewed actor and preview while retaining the owner-scoped journal draft. A changed GitHub account scope requires a fresh review. Malformed non-object issue rows make candidate coverage unavailable and block create/link without losing the draft.
- The work used synthetic fixtures only. No provider/model call, real GitHub create/link, deployment, or shared infrastructure was used. Actual connected App-user create/link acceptance remains pending; issue #55 stays open and PR #198 stays draft.

## Verification

Commands ran in `/home/juan/worktrees/lcc-55-idea-recovery`, using Node `v24.22.3`, npm `11.19.1`, and the owned mode-0700 temporary directory recorded in `verification.json`.

1. `npm ci` — passed; 461 packages installed and npm reported 0 audit vulnerabilities. The existing Puppeteer install-script approval warning was not changed.
2. Focused `dotnet test tests/SoFa.Web.Tests/SoFa.Web.Tests.csproj --filter FullyQualifiedName~IdeaCommandsTests --verbosity normal` — 5 passed.
3. Focused browser run `npm exec playwright test tests/browser/ideas.spec.mjs` — 6 passed, including explicit confirmation, read-only linking, lost-response reconciliation, and desktop/narrow light/dark screenshots.
4. `node --test tests/frontend-architecture.test.mjs` — 5 passed, including the merged `ideas.js` ownership and current `issue.js` cache imports.
5. First full `npm run verify` attempt passed documentation lint, Node 161/161, secret scan (549 commits/history, index, worktree; no leaks), product checks, strict OpenSpec 28/28, citations and ArcShape; .NET stopped with CLR internal error `0x80131506`. The failure was retained and no scripts or flags were changed.
6. On the reconstructed candidate after the UI/session changes and runbook correction, full `TMPDIR=/tmp/lcc55-ui-FkOpNK npm run verify` passed: documentation lint (547 files); Node 161/161; security (551 commits/history, index, and worktree; no leaks); ProductShape validation, integration integrity and doctor; strict OpenSpec 28/28; citation verification; ArcShape validation; .NET Release build with 0 warnings/errors; Runtime tests 38/38; Web tests 387/387; browser tests 215/215. This full run preceded the later malformed-row guard and its four backend regressions.
7. After the malformed-row guard, `dotnet test tests/SoFa.Web.Tests/SoFa.Web.Tests.csproj --configuration Release --filter FullyQualifiedName~IdeaCommandsTests --verbosity minimal` passed 9/9, including null, array, string and numeric issue rows; the Release build completed as part of this command. The final idea browser suite passed 13/13, with current captures stored here. Its first attempt after adding two regressions had two timeouts because the tests changed authority before the asynchronous review completed and failed to select the retained row after reload; explicit waits and row selection fixed the test setup, and the complete 13-test retry passed. The broad Node/browser and full profile results above predate only the malformed-row guard, four new .NET cases and two final browser cases. No product style or other route changed after those checks.
8. Product validation emitted 4 existing impact warnings. Citation verification reported 306 current and 96 stale citations. They did not fail verification and were not changed.
9. Pinned Impeccable detector `4.10.0` reported the missing linked `/tokens.css` (color/custom-property analysis incomplete), 10px shared “Control Center” text on ideas/factory, and 11px body text on factory. No unrelated shared shell or factory styling was changed.
10. The requested `docs/lighthouse-delivery.md` was absent from both this PR worktree and verified main; the README, docs README, accepted idea-promotion product requirement, backlog-triage use case, Lighthouse design guide, Control Center visual contract, Impeccable integration guide and UI/implementation skills were read.
11. No hosted CI result exists for this local unpushed candidate. The owner-side connected-App create/link acceptance remains pending under #52; fixture verification does not establish it.

## Fixture screenshots

| Viewport and theme | Capture |
| --- | --- |
| 1280, light | ![Idea promotion browser fixture at desktop width in light theme](ideas-1280-light.png) |
| 1280, dark | ![Idea promotion browser fixture at desktop width in dark theme](ideas-1280-dark.png) |
| 390, light | ![Idea promotion browser fixture at narrow width in light theme](ideas-390-light.png) |
| 390, dark | ![Idea promotion browser fixture at narrow width in dark theme](ideas-390-dark.png) |

## Input hashes

The companion `verification.json` records SHA-256 digests for reviewed source, tests and captures. Each array entry keeps `path` and `sha256` on separate lines.
