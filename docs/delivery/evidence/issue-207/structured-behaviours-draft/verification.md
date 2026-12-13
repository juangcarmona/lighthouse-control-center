# Issue 207 structured-behaviour draft receipt

## Inputs

- Repository: `juangcarmona/lighthouse-control-center` (GitHub repository ID `1425429121`).
- Issue: `#207`, “Adopt PDaC v1alpha2, humanize product docs and derive E2E evidence from behaviours” (task reference; no issue write performed).
- Product base: `26ba59eb169312b70a34217062aea91178517288` (`origin/main` after PR #269).
- Product Change: `CHG-LCC-STRUCTURED-BEHAVIOURS-001`, draft only.

## Verification record

1. **Full verify before PR #269:** `npm run verify` passed on the prior base `70b708e825b49614a8649a89529a3d9e1e536552`: 161 Node tests, runtime suites (38 Runtime and 382 Web tests), and 204 browser tests passed. This result is pre-merge evidence, not a result on the current package lock or final draft contents.
2. **Full verify after PR #269:** all checks through ArcShape passed. The .NET profile stopped with `Fatal error. Internal CLR error. (0x80131506)` after Aspire bundle extraction. This run is failed; it is not reported as a green full verify.
3. **Profile component checks:** `scripts/check-dotnet-profile.mjs` and `scripts/check-workspace-publish.mjs` both passed when run separately immediately after that failure.
4. **Final focused integration checks:** binding and reporter tests passed 6/6 after the reconciliation-scenario edits. Product Change overlay validation passed with 0 errors and 0 warnings. Markdown lint and `git diff --check` passed.
5. **Native ProductShape evidence inspection:** v1alpha2 CLI verification of the retained historical report found five citations current against the unchanged canonical product model. The report retains its original run revision `498da8ca6a40a11b93a0c31fb0eb6352bd17472d`; it was not rewritten or presented as a new run.
6. **Product Explorer:** generated successfully with `prodshape --serialization-version v1alpha2 graph --format html --product-name 'Lighthouse Control Center'`. The generated view is not approval evidence.

## Reconciled scenario source hashes

These SHA-256 values hash the exact proposed Markdown files whose hashes are recorded in the draft bindings:

- `SB-WORK-COMMAND-RECONCILED-ACCEPTED`: `sha256:sha256:26da69ada9d96079dba7264775de70f34982db9682ac54b6af694c75f4dc7bb6`
- `SB-WORK-COMMAND-RECONCILED-REJECTED`: `sha256:sha256:d976c9dd77b32dcc4691eb5b325681907ac39f8f49b69acfa3812202d1796f8c`

Each positive scenario now starts with authoritative source evidence correlated to the original request and intended effect, with the respective accepted or rejected result. The general missing-or-uncorrelated-evidence rule is recorded in both boundaries; it leaves the outcome uncertain without retry. Neither scenario asserts a provider-specific receipt or approval.

## Limits

The seven new work-command examples remain unimplemented, unmapped to executable cases and without run evidence. At receipt creation, no product approval, apply, archive, baseline edit, push or issue write had occurred. This corrective commit remains unpublished; no approval, application or issue write has since been performed. Historical green verification and standalone profile checks do not replace a green full verify on the final tree.
