# Issue 119 operator-scope implementation receipt

## Candidate and scope

This work recovers PR #196, “Add explicit project read scopes for multiple operators,” against issue #119. The original PR head was `4890d91197e22f8fc866dfa96a5e050621728270`; its selected main base was `f79343aaee6643eebc16835cb4780e484a46c046`. No GitHub writes, push, PR update, issue update, or real identity/provider calls were performed.

The original PR head itself has the message `merge: reconcile project and host inventory scopes`, which fails the current conventional-commit `type-enum` rule. The old PR/worktree/history remains untouched and is not the publishable candidate. Its reviewed net delta was saved as `/tmp/lcc119-verify.BXMxBf/issue119-reviewed-delta-795b4f4.patch` (SHA-256 `34b45a3162c12086fbd0f5e7eb50f47c39e489fe1c8126d3736242c8843512ba`); the source candidate tree archive is `/tmp/lcc119-verify.BXMxBf/candidate-tree-795b4f4.tar.gz` (SHA-256 `7d3f1249aac1e35564fd447d17dcd07d0dc7d5f364128f295c6be38c977f2492`).

A clean candidate was reconstructed in branch `fix/119-operator-scopes-reviewed` from main `f79343aaee6643eebc16835cb4780e484a46c046`. Conventional feature commit `48528b4f686250c17938f98f5a674a61f72c50e9` contains the exact reviewed net patch; its binary diff from the selected base hashes to the same patch digest above. After main advanced with PR #284, the candidate merged current main `2ad27b48706c8a9ffa1fc685390fb495be073efd` through ordinary merge commit `eb162d403831a128369423da94469c2fec099421`. PR #284 added two inventory files and modified `tests/README.md` (three paths total). The merge had no file conflicts. Its generated merge message was rejected by the normal commit hook, then the merge was completed with `chore(119): merge latest main`; no hook bypass was used. Current source tree is the merge commit above plus this receipt update. The original reviewed implementation and UI files match the archived candidate by content hash. Hosted full CI is still required on this final head.

The implementation keeps the exact main version of `.lighthouse/implement.json` and `tests/lighthouse-adoption.test.mjs`; neither self-admits issue #119. Main's exact `RejectCredential` revocation callback and generation/session/cancellation guards remain. `SourceControlAccess.OpenRepository` now blocks explicit project-read grants centrally, covering handlers that call it directly as well as `Open` callers. A focused regression verifies both issue controls and practice assessment make no source requests when a read grant is insufficient. Explicit operator sessions remain volatile and are not shared across identities or restored after restart; the legacy single-owner path remains unchanged.

Before later integrating issue #55/PR #198, reconcile its owner-scoped `/api/ideas` journal with operator scopes. The idea journal has not been qualified for multi-operator ownership/session isolation; this candidate does not copy or claim that feature.

## Product citations and specifications

The three shortened requirements preserve these contracts: each operator explicitly authorizes GitHub, the server verifies and displays the account bound to the initiating identity/session, and operator credentials or installation bot tokens cannot substitute; the server authenticates operational reads and writes and admits only exact configured issuer/subject pairs; factory filters retain permitted selection and explicit count scope, while stale evidence is retained only under the same identity/session/connection/scope and cleared on authority loss.

The original proposal had 18 references to `BR-LAN-PRIVILEGE-BOUNDARY` and 5 to `BR-PROVIDER-OPERATIONS` (23 total). The first full run reported only 17 of the former because one requirement-level reference had been accidentally removed during an earlier condensation; that reference was restored. The ProductShape `cite` command supplied the current digests. Only those 23 references in the issue-119 proposal were refreshed. The final global verification reports 437 citations: 341 current, 96 stale (the exact main baseline), 0 tampered, and 0 unresolved. No ProductShape model or unrelated consumer was changed.

`openspec validate issue-119-proposal --type change --strict --no-interactive` passes. The four existing ProductShape warnings in `chg-access-continuity-001` remain unchanged and outside this change.

## Verification

Environment for the recorded test runs: Node `v24.22.3`, npm `11.19.1`; private `TMPDIR=/tmp/lcc119-verify.BXMxBf` (mode 0700, directly under `/tmp`). The two full `npm run verify` attempts and the VSTest list-only diagnostic were preparation diagnostics, before the final OpenSpec requirement restoration/condensation and refresh of all 23 issue-119 citations. They are not results for the completed source candidate. The focused .NET, browser, and visual runs below were performed on completed source candidate `795b4f4baa8e7cd2e30bb0fe4040741d375b5f42`, after those edits and citation updates. Its implementation, specification, runbook, tests, and screenshot contents were transferred with the exact archived patch; the later changes are this receipt update and the three paths from main PR #284 described above. The relevant implementation and test hashes below were checked against the final tree. No shared services, providers, live credentials, or source writes were used.

For reconstruction, the exact lockfile installation ran `npm ci` under Node `v24.22.3` and npm `11.19.1`; the repository `prepare` script installed the configured Husky hook runtime. This setup changed no tracked dependency files. Both conventional commits and the merge commit were accepted with the hooks active.

- Focused .NET regressions for `ExplicitProjectReadBlocksIssueControlsAndDirectRepositoryControlReaders` and `ExplicitOperatorSessionsDoNotShareOrRevokeEachOthersGitHubConnection`: 2 passed.
- Browser tests for account and factory: 34 passed. The separate visual run covered account and factory at desktop and 390px, light and dark: 8 passed. Factory fixture axe checks reported no violations; this is fixture-scoped evidence, not connected-user acceptance or overall visual-conformance proof.
- Eight sanitized synthetic-fixture screenshots are stored beside this receipt: account and factory, light/dark, desktop/390px. They contain fixture data only.
- Preparatory diagnostic, `dotnet vstest tests/SoFa.Runtime.Tests/bin/Release/net10.0/SoFa.Runtime.Tests.dll --ListTests`: exit 0; VSTest 18.0.2 enumerated tests. This did not run the suite and does not establish a test pass.
- Preparatory `npm run verify` failed twice with the same CLR error `0x80131506`. The first run failed during Aspire bundle extraction at `scripts/verify-runtime.mjs:30`, before test execution. The one normal retry passed restore, Release build and analyzer checks, then failed while invoking `dotnet` at `scripts/verify-runtime.mjs:33`, before the VSTest banner. No assertion failure was observed. Per instruction, there was no third full retry, no build-server restart, and no verifier/flag changes.
- The Impeccable detector was explicitly run with `detect --json --changed` and exited 2. It could not resolve the linked `/tokens.css` from this worktree and reported existing CSS warnings for side-tab accents, rounded accent borders, and 10px functional text. No CSS was changed. Accessibility assertions in the fixture tests are not presented as Impeccable or connected-user acceptance.
- `git diff --check f79343aaee6643eebc16835cb4780e484a46c046...HEAD` passed. A first-parent check includes inherited main evidence logs with trailing whitespace; those files were preserved and the comparison against the selected main base is clean.

The complete local logs remain under `/tmp/lcc119-verify.BXMxBf`; their SHA-256 digests are recorded below so the preparation failures and completed-candidate passes remain distinguishable. This receipt records local checks only. Exact-head hosted CI, independent review, and real dual-account/App-user acceptance remain pending. Existing product and operational approvals remain applicable. The user has authorized the routine merge once those gates pass; no additional generic maintainer approval gate is introduced here. PR #196 and issue #119 remain open/draft.

## Log hashes

| Log or reconstruction input | SHA-256 |
| --- | --- |
| Reviewed binary net delta from main to source candidate | `34b45a3162c12086fbd0f5e7eb50f47c39e489fe1c8126d3736242c8843512ba` |
| Archived source candidate tree | `7d3f1249aac1e35564fd447d17dcd07d0dc7d5f364128f295c6be38c977f2492` |
| Full verify, first attempt | `73e90392cd16377551cfd2bf81e4654c1495143970bd01fd0575e960b10d70f7` |
| Full verify, single normal retry | `1bddd335057bdff5b6016caca6c4fd14fcffeedbe54ff98f106f7a204b27a69c` |
| VSTest list-only diagnostic | `80ecd645714f4a97a3a1e286f1f1d5e1773fe28a7f0df5bcf8f9b8e83f165521` |
| Focused .NET regressions | `413573d624a0a26a892a09b51dd99c088e1a37638034b5cd4bf51c91e43b7719` |
| Account and factory browser suite | `aa62041b29359938c7c2fd0b9e14861cd8bada342982e5c7357fd70353d70c37` |
| Account and factory visual run | `98035212cedd342636f3174376e84ebb12822dc8c82682ed0864ce1dfd686323` |
| Product citation verification | `5f77b6ea5739dbfd684ab713515eecb932a2f1a2ab4e75a6b679b0933992c686` |
| OpenSpec strict validation output | `Change 'issue-119-proposal' is valid` |
| Impeccable detector output | `26b5828298e524bb033763db87a32a402399071666a4476f5b775eb42a092a26` |

## Source and screenshot hashes

Each hash is SHA-256 of the file at the candidate tree recorded above.

| Path | SHA-256 |
| --- | --- |
| `src/SoFa.Modules.Workspace/Source/SourceControlAccess.cs` | `078d8e1ff1038cf679863925b11497f702607bbdee2998d276395ba44b86dda7` |
| `src/SoFa.Modules.Workspace/Identity/OwnerIdentity.cs` | `e4347821846e2502739c634fb4f084cc33016d82979d6a3b0e60d31d49443311` |
| `src/SoFa.Modules.Workspace/Identity/OwnerSessions.cs` | `af2a45079830a98d197f150d448506d98860ca64fdb21c39ef2e3a3805a84c77` |
| `tests/SoFa.Web.Tests/SourceControlTests.cs` | `853ecbf55b7d9127f6f1d8843c924e7865942aec3508be600013eddc7779d8a7` |
| `tests/SoFa.Web.Tests/OperatorAccessTests.cs` | `cedff523bb2b21b6b77633da1759f8b19f8aff04f70fad12570a880b0c4562f4` |
| `tests/SoFa.Web.Tests/OwnerBoundaryTests.cs` | `1cf076ba6ae00065e7b97bc321c4a221434f415985f9ea2dd43a5fe5710c3bc4` |
| `openspec/changes/issue-119-proposal/specs/factory-overview/spec.md` | `2fc6798b5bd3cca3c04fdbeacc7247640696e699f495890221112582bc21e57c` |
| `openspec/changes/issue-119-proposal/specs/github-user-connection/spec.md` | `288673df0d98007363b84c96ca430734e2b05a6caa8794761bf1e0fe0bb5f777` |
| `openspec/changes/issue-119-proposal/specs/owner-access/spec.md` | `0f9cf8bf4a7a6cd9537b034af2cbb9206cef8b8b6d4c214c22e3a965096bf0b9` |
| `.lighthouse/implement.json` (byte-identical to main) | `7618d2105bd49150e98346080329b3d90f840644f097495d7cbdd7a93fb9fb70` |
| `tests/lighthouse-adoption.test.mjs` (byte-identical to main) | `91be31b01bc4c540d099e9e9a5d47dcef7509bf6d975ff167754a011dbf391c8` |
| `src/web/public/account.js` (existing main UI exercised by fixture) | `160f154e13a265ccac8f735c497ffe85812a90b55571390de72438e60c43b17c` |
| `src/web/public/account.css` (existing main UI exercised by fixture) | `9893af0e6869b295237a545006fefea0b3ff7a666882339bcc61712acccb42bc` |
| `src/web/public/factory.html` (existing main UI exercised by fixture) | `329c610989152c9e537383d011e7e8d9f88362e9ce1d4fd3fdb860d17ce06047` |
| `src/web/public/factory.js` (existing main UI exercised by fixture) | `54415acc201989fcaae9e0ab15345588c631e9d0d9bf8f786259498b8228d677` |
| `src/web/public/factory.css` (existing main UI exercised by fixture) | `4ab89e2d9aad2f04c23f79079d6bd9900c35c9d61cdfb33d70afb86f70e9f230` |
| `src/web/public/app.css` (existing main UI exercised by fixture) | `191a06746575e28c9ace1469fb0996f12d8dcbf4c7bebd1bcb4f760675e4d001` |
| `operator-scopes/account-light-1280.png` | `ba34a326282688d1aa19f6990e702978e983ede720b3c717640e7807d47c2c19` |
| `operator-scopes/account-dark-1280.png` | `b9576461acbadd2d018ce74a281bb1dc20531aa6f9f47d7e077b5d2911b7d8b6` |
| `operator-scopes/account-light-390.png` | `a355aa2f34d7bfc8085d8dfae787b13fde828d075751e2a9693a9dd5878051cd` |
| `operator-scopes/account-dark-390.png` | `fc2fceb52db649100dcffb3fada24d0f25e45da11bb3aa26d96352f0f48db6bf` |
| `operator-scopes/factory-light-1280.png` | `a04bfd81b3458eea5851cea4b09cda4d5fb89e94aec4c1562c56a941cf16c69a` |
| `operator-scopes/factory-dark-1280.png` | `b36aabc8e0224651f140f3c8336626571403e6e308cb60abc1cb9329f1f5dbc0` |
| `operator-scopes/factory-light-390.png` | `a99218cc8a57dd2c335b66b57d7bec5894acfff497e07c2f59c4f6ee8f26353c` |
| `operator-scopes/factory-dark-390.png` | `dc3ca9a7fe43577d3776990714c71c86f63c428ef65a38679afdf875f437a604` |
