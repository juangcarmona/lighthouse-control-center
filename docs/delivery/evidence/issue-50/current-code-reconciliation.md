# Issue #50 current-code reconciliation

Baseline: `juangcarmona/lighthouse-control-center` (repository ID `1425429121`), commit `2ad27b48706c8a9ffa1fc685390fb495be073efd` (tree after PR #284). This receipt compares the current proposal tasks with source, tests and documentation at that commit. It supplements the historical `final-code-audit.json`; it does not rewrite or supersede that earlier review.

## Task 3.3 — browser and source-fixture verification

At the baseline, task 3.3 is checked in [`tasks.md`](../../../../openspec/changes/issue-50-proposal/tasks.md). The implementation and named regressions support that code-checkpoint status:

| Area | Source evidence |
| --- | --- |
| Bounded issue read, source identity and explicit conversation paging | [`GetIssueContextHandler.cs`](../../../../src/Lhcc.Modules.Workspace/Source/GetIssueContextHandler.cs); `IssueContextTests.OrdinaryUnlabelledIssueAndSecondConversationPageKeepSourceIdentityAndCoverage`, `PaginationRejectsSourceChangesAndTheHardPageCapBeforeReadingComments`, and `PullRequestsAndUnavailableConversationsAreNeverOrdinaryIssuesOrEmptyCollections` in [`IssueContextTests.cs`](../../../../tests/Lhcc.Web.Tests/IssueContextTests.cs). |
| Correlated result/artifact projection and unavailable/expired evidence | [`IssueEvidence.cs`](../../../../src/Lhcc.Modules.Workspace/Source/IssueEvidence.cs); `SourceAssociatedBlockedProposalRemainsDistinctFromItsSuccessfulWorkflow` and `ExpiredArtifactIsExplicitAndNeverDownloaded` in [`IssueEvidenceTests.cs`](../../../../tests/Lhcc.Web.Tests/IssueEvidenceTests.cs). |
| Issue presentation | [`issue.js`](../../../../src/web/public/issue.js) renders the bounded conversation, source evidence and explicit unavailable/blocked states exercised by the browser cases below. |
| Keyboard, accessibility, hostile Markdown, long paginated conversation and narrow layout | `issue context {1280,390}: paginated, inert Markdown, blocked result, keyboard and accessibility` in [`issue.spec.mjs`](../../../../tests/browser/issue.spec.mjs). It uses a controlled browser fixture, verifies the blocked proposal separately from successful workflow execution, loads a second page, checks keyboard activation, Axe violations, page overflow and that requests are GET-only. |

This is fixture and source-test evidence. It does not establish a real connected-user issue read, a physical-phone rehearsal or an active source reservation.

## Task 4.2 — reader documentation and architecture

At the same baseline, task 4.2 is checked in the proposal. The implemented issue-read boundary is described in [`06-runtime-view/README.md`](../../../architecture/06-runtime-view/README.md); the reader’s pagination, history and artifact limits are described in [`issue-history.md`](../../../runbooks/issue-history.md). Product citations remain in the proposal’s Product grounding section and were included in baseline repository verification.

The root-verified hosted checks for baseline commit `2ad27b48706c8a9ffa1fc685390fb495be073efd` were [Verify repository run 49143564888](https://github.com/juangcarmona/lighthouse-control-center/actions/runs/49143564888) and [Lighthouse foundation run 49143564932](https://github.com/juangcarmona/lighthouse-control-center/actions/runs/49143564932), both `SUCCESS`. They verify the baseline tree; they do not verify this newly added receipt or provide connected-user acceptance.

## Still pending

- Task 4.1: observe a real issue and paginated conversation through the explicitly connected GitHub user, preserving source identity and coverage.
- Task 3.4: the shared issue-control contract can expose source-reported reservation facts, but those observations do not establish a live host lease. Active reservation coverage remains unknown until demonstrated against a real source; fixtures are not a live reservation.
- Task 4.3: current-head CI, independent Done review and integration remain separate gates.

Neither checked task 3.3 nor 4.2 closes #50 or proves source-user acceptance. Keep the historical audit unchanged and preserve the open tasks above.

## Baseline source hashes

SHA-256 digests below bind the cited repository files to the baseline commit above.

| Path | SHA-256 |
| --- | --- |
| `openspec/changes/issue-50-proposal/tasks.md` | `35b154bb7d7cc633715e0026aeadcfa6c7fc9f7300e513081fd680c6ea6d5c9d` |
| `src/Lhcc.Modules.Workspace/Source/GetIssueContextHandler.cs` | `f4ac5e5510ad9327ad48559b444d62854e3c4dd8b87567ec499464ade6f2e59b` |
| `src/Lhcc.Modules.Workspace/Source/IssueEvidence.cs` | `5e20b469be066c36b08610a8c0d9a075a408b55d9a555b7cf6abc0bfc722deaa` |
| `src/web/public/issue.js` | `eff4937facd08a64107c05ba121a9f24e58dc878accf2bd407e57bb764ed1e35` |
| `tests/Lhcc.Web.Tests/IssueContextTests.cs` | `4b02d3a98e5f73a157a3e2a2208a5af4fe480249b181fdddeb8005c2f854ab63` |
| `tests/Lhcc.Web.Tests/IssueEvidenceTests.cs` | `465f4633dc89bc1b2f0dfb5f381980414467d74fefa352f8a0ab2a8b2bf1168a` |
| `tests/browser/issue.spec.mjs` | `33fcf3f69d03c5b534129529dc8d331aaa17c23bc3c7c6dcce83a6f4c63f3465` |
| `docs/architecture/06-runtime-view/README.md` | `a0f391370b4f2b049af86f59954071e200f3deb6b9ae6681ceba34b627f5b505` |
| `docs/runbooks/issue-history.md` | `6bffb5c522f59154474825eaec2df3fa63a9b352a170b20f060288629bbf61a1` |
