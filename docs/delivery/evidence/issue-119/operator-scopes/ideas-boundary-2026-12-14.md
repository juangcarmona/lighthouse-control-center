# Issue 119 owner-ideas boundary evidence

## Candidate and scope

This dated receipt records the issue-119 guard against composing explicit project operators with the owner-scoped ideas journal. The tested source head is `940ed89b72a9cff91d572aa803a3b6b6e1537b33`. The guard is in `OwnerIdentity.Gate`: after session validation and the local-sign-out escape, explicit-access mode denies `/api/ideas` and `/workspace/ideas` (including descendants and case variants) before provider-session or route-handler resolution. It returns an empty 404. Legacy owner mode remains available. The final candidate retains the pre-existing `OperatorAccessTests.cs` byte-for-byte (`git blob cc4d1cd480f956acaf4111eb79ff43684a738f90`); the final source has all of its original assertions.

The test surface also contains a private, reproducible composition fixture at [`fixtures/ComposedIdeaOperatorBoundaryTests.cs.txt`](fixtures/ComposedIdeaOperatorBoundaryTests.cs.txt). Its SHA-256, identical to the test file in both scratch compositions, is `6ed5de24f377b9d5c026a3359fbeb31f7006e50d370a3de0baded11ac9dbde1a`. It is evidence code, not a production feature or a compiled repository test. The durable guard regression remains `tests/Lhcc.Web.Tests/IdeaOperatorBoundaryTests.cs` (`b30d9db5c0b6db500c7e27db0d057000bf3f4cd0`).

No push, GitHub update, provider call, real account admission, shared-runtime operation, or product-model approval occurred. The candidate proves local source behavior only. Real dual-account/app-user acceptance and hosted final-head CI remain pending.

## Composed behavior proof

The test was run against two isolated scratch compositions, without joining the features on the candidate branch. The baseline scratch merge `ea345210b48e92663d4ac1706d0466adcd10ce3b` has parents `0ff4b26b85291e119661be82d56ebc21fd416975` (issue 119 candidate) and `8eca4683bd6afa2837190e4b92a54a42ce85aa36` (issue 55/PR 198 candidate). Its committed source tree is `29cddd9c5065dd22309c31fe1e4c4a45aa26abf2`. The guarded scratch merge `7df8977628d493ea76b0c5b38d98133412d7172e` has parents `ea345210b48e92663d4ac1706d0466adcd10ce3b` and `6868944c14f830391e820e65d9db07d92a75f6a1` (operator ideas-route guard); its committed source tree is `ef75d44da3b185cd524e0312c45481f555bd88a9`. The fixture bytes in both runs had SHA-256 `6ed5de24f377b9d5c026a3359fbeb31f7006e50d370a3de0baded11ac9dbde1a`. These scratch merge objects are not prerequisites for reproduction; recreate them with ordinary local merges from the listed reviewed parents:

Both runs used the same fixture bytes and the same filtered test command. Set `LCC_COMPOSED_IDEA_MODE=baseline` in the first composition, then `LCC_COMPOSED_IDEA_MODE=guarded` in the second:

```sh
receipt_repo="$(git rev-parse --show-toplevel)"
(
  set -eu
  bundle=/home/juan/.npm/_npx/010ee680b2e968d8/node_modules/.bin
  export PATH="$bundle:$PATH"
  node --version | grep -Fx 'v24.22.3'
  npm --version | grep -Fx '11.19.1'
  dotnet --version | grep -Fx '10.0.116'

  root=$(mktemp -d /tmp/lcc119-composed-repro.XXXXXX)
  chmod 700 "$root"
  mkdir -m 700 "$root/tmp" "$root/dotnet-home"
  export TMPDIR="$root/tmp" DOTNET_CLI_HOME="$root/dotnet-home"
  checkout="$root/worktree"
  git -C "$receipt_repo" worktree add --detach "$checkout" 0ff4b26b85291e119661be82d56ebc21fd416975
  cd "$checkout"

  run_logged() {
    label=$1; shift
    if "$@" >"$root/$label.stdout" 2>"$root/$label.stderr"; then status=0; else status=$?; fi
    printf '%s\n' "$status" >"$root/$label.exit"
    sha256sum "$root/$label.stdout" "$root/$label.stderr" >"$root/$label.sha256"
    return "$status"
  }

  # Install owned dependencies before normal hook-bearing merges.
  run_logged npm-ci npm ci
  run_logged baseline-merge git merge --no-ff 8eca4683bd6afa2837190e4b92a54a42ce85aa36 -m "chore: compose reviewed issue 55 candidate for isolation check"
  mkdir -m 700 -p tests/Lhcc.Web.Tests
  cp "$receipt_repo/docs/delivery/evidence/issue-119/operator-scopes/fixtures/ComposedIdeaOperatorBoundaryTests.cs.txt" tests/Lhcc.Web.Tests/ComposedIdeaOperatorBoundaryTests.cs
  printf '6ed5de24f377b9d5c026a3359fbeb31f7006e50d370a3de0baded11ac9dbde1a  %s\n' tests/Lhcc.Web.Tests/ComposedIdeaOperatorBoundaryTests.cs | sha256sum -c -
  test "$(git rev-parse HEAD^{tree})" = 29cddd9c5065dd22309c31fe1e4c4a45aa26abf2

  # Restore the locked solution, then run the filtered fixture with named inherited DB/runtime/port overrides removed for each child.
  run_logged baseline-restore env -u LHCC_TEST_DATABASE -u LHCC_RUNTIME_TEST_SCOPE -u ASPNETCORE_URLS -u ASPNETCORE_HTTP_PORTS -u ASPNETCORE_HTTPS_PORTS -u DOTNET_HTTP_PORTS -u DOTNET_HTTPS_PORTS dotnet restore LighthouseControlCenter.slnx --locked-mode
  run_logged baseline-test env -u LHCC_TEST_DATABASE -u LHCC_RUNTIME_TEST_SCOPE -u ASPNETCORE_URLS -u ASPNETCORE_HTTP_PORTS -u ASPNETCORE_HTTPS_PORTS -u DOTNET_HTTP_PORTS -u DOTNET_HTTPS_PORTS LCC_COMPOSED_IDEA_MODE=baseline dotnet test tests/Lhcc.Web.Tests/Lhcc.Web.Tests.csproj --no-restore --filter 'FullyQualifiedName~ComposedIdeaOperatorBoundaryTests'
  run_logged guard-merge git merge --no-ff 6868944c14f830391e820e65d9db07d92a75f6a1 -m "chore: compose reviewed operator boundary guard"
  test "$(git rev-parse HEAD^{tree})" = ef75d44da3b185cd524e0312c45481f555bd88a9
  run_logged guarded-restore env -u LHCC_TEST_DATABASE -u LHCC_RUNTIME_TEST_SCOPE -u ASPNETCORE_URLS -u ASPNETCORE_HTTP_PORTS -u ASPNETCORE_HTTPS_PORTS -u DOTNET_HTTP_PORTS -u DOTNET_HTTPS_PORTS dotnet restore LighthouseControlCenter.slnx --locked-mode
  run_logged guarded-test env -u LHCC_TEST_DATABASE -u LHCC_RUNTIME_TEST_SCOPE -u ASPNETCORE_URLS -u ASPNETCORE_HTTP_PORTS -u ASPNETCORE_HTTPS_PORTS -u DOTNET_HTTP_PORTS -u DOTNET_HTTPS_PORTS LCC_COMPOSED_IDEA_MODE=guarded dotnet test tests/Lhcc.Web.Tests/Lhcc.Web.Tests.csproj --no-restore --filter 'FullyQualifiedName~ComposedIdeaOperatorBoundaryTests'
)
```

Run the snippet from the checkout containing this receipt. The subshell keeps its `PATH`, `TMPDIR`, and `DOTNET_CLI_HOME` overrides out of the caller environment. Keep the worktree and all logs under the private root. Record each command, exit file, stdout/stderr hashes, fixture hash, and committed source-tree hash. Use normal merges with hooks enabled. Confirm each filtered test log reports the expected two tests rather than treating exit status alone as proof. The listed `env -u` options remove those named inherited database, runtime-scope, and ASP.NET Core/.NET fixed-port overrides only from restore/test child processes.

For each run, preserve the mode variable in that process environment. The test creates a fresh Linux-only `0700` private root containing separate `sessions`, `session-keys`, `journal`, `journal-keys`, and `framework-keys` directories. Its in-memory configuration uses the synthetic issuer `https://identity.invalid/realms/dev`, repository/project `example/alpha`/`alpha`, and two admitted synthetic read operators (`operator-a`, `operator-b`); a separate legacy-owner case verifies listing and saving. A fake source handler fails if called. The test asserts the effective framework Data Protection `XmlRepository` resolves to the exact private `framework-keys` directory before app startup; session and journal keys also remain under their test-owned private directories. Earlier scratch output that selected the host profile key repository was excluded. No global key contents were inspected or deleted.

On the baseline composition, both tests passed by demonstrating the existing exposure: an admitted explicit operator received the seeded owner draft from `GET /api/ideas` and made a CSRF-valid `POST /api/ideas` mutation. The test asserted that idea-command and journal services resolved, while the upstream-call count stayed zero. The test also verified the legacy owner path. This is a controlled expected-exposure probe, not a failing test and not a production acceptance result.

On the guarded composition, both tests passed: each explicit operator received empty 404 responses across the tested idea-list/workspace paths and HTTP methods; the counted provider-session, idea-command, journal, and upstream resolutions remained zero; an independently reopened journal matched its before snapshot; and the legacy owner could still list and save. The no-header request returned 401, so this fixture does not claim to test a named, unlisted operator. Both synthetic operators carry the same `alpha` grant, so this proves blanket ideas-route denial in explicit mode, not cross-project A/B isolation. No real provider or external source was used.

Reproduction proof outputs:

| Composition | Expected mode/result | Log SHA-256 |
| --- | --- | --- |
| `ea345210b48e92663d4ac1706d0466adcd10ce3b` | `baseline`; 2/2 tests passed and confirmed the expected owner-journal read/mutation; combined output log at `/tmp/lcc119-composed-baseline.ynPyUj/baseline-proof-final.log` | `1b9a62e48a9cf1d8d7427e9ea79b35ac62785cb16c8427ad49b2d1217f112a6f` |
| `7df8977628d493ea76b0c5b38d98133412d7172e` | `guarded`; 2/2 tests passed with empty denials, zero counted resolutions, unchanged journal, and legacy-owner control; combined output log at `/tmp/lcc119-composed-guard.AjXc8I/composed-guard.log` | `b09f767bb7178296a28e06c26323635ae122eb39736f9c73fba7dbcf3965c824` |

The original proof runs retained one combined tool log per composition, not separate stdout and stderr files. Both commands exited 0 and the complete outputs reported 2/2 tests; separate stream hashes are not available for those completed runs.

Earlier scratch attempts are retained as diagnostics, not acceptance evidence. The initial fixture with test SHA `3f9f3a0ebe632f216289a4ae0a9d0a4ae01b4f5a08e331cba0c714bb0204ff3d` had an owner-seed precondition mismatch; its logs (`6c0d865243a9f8f155e73a3001daed98748d3d97e23ab21de92dc33f1ca35298`, `e254c2417949d5e1cd4062e72ca1e7b15ea8a970d19701ac9b73605867a9780f`) are not counted. One earlier compile/setup log (`23c34fbcdefb7a78980308d5ade18d93619664f79f258f5a0db6d1a64975abe8`) records an incomplete scratch fixture and missing installed UI tokens; it is not a test result. Earlier framework-key runs that selected the host profile repository are excluded (example log SHA `98587fc922ececc088b51444630e207145d77fbf3f17b736c2a56a740e6e110a`); they establish no claim about global key reads or writes. The final private-root proof above is the only composition evidence relied on here.

## Verification

Toolchain: Node `v24.22.3`, npm `11.19.1`, .NET SDK `10.0.116`, VSTest `18.0.2`. The targeted whitespace verification passed after a formatting-only test-file commit (`940ed89`); its output SHA-256 is `6ca88628711816df77f26e5a87bd7ac7b6ae4765f8d67d7b4335ad71e2bd3a7e`. A preceding full verification at `ba60c2424f9a13fe991729acdc854413ad737fe4` stopped at profile whitespace validation with ten findings in the new nested test loop; it did not reach test execution (log SHA-256 `9119d47c9c9d64cb8d31a8800b7706304ae27758fce1ae6f99aea1f5951ea6cf`). The indentation-only fix was then checked directly and the full suite was run once on source `940ed89`.

`npm run verify` completed with exit 0 at source `940ed89b72a9cff91d572aa803a3b6b6e1537b33`, with `LHCC_RUNTIME_TEST_SCOPE=all`, `LHCC_TEST_DATABASE` unset, and private temporary directories directly under `/tmp`. Results recorded in `/tmp/lcc119-full-verify-final.K7Ghns/npm-verify.log` (SHA-256 `6295f5f42c47bcedc8c613274d94e5c217d8bdacd652e8998075b17199cc222c`):

- Node tests: 162/162 passed.
- Product validation: 0 errors and 4 existing `PRODUCT029` warnings in `chg-access-continuity-001`; ProductShape doctor reported 0 model warnings across 87 artifacts.
- OpenSpec strict validation and documentation/architecture checks passed. Product citations: 437 total, 341 current, 96 stale, 0 tampered, 0 unresolved; the stale set is the recorded baseline. Product integration inventory: 90 documents, all current (80 bound, 10 exempt, 0 unclassified).
- Runtime: 38/38 passed under scope `all`, including Docker-backed `EngineTests`; web tests: 405/405 passed. The Release build completed with zero warnings and zero errors.
- Browser: 209/209 Playwright tests passed in 6.8 minutes.

The verification summary binds to `940ed89`, before this receipt and fixture-copy commit. The prior 38-test focused owner/ideas security run passed at `ba60c2424f9a13fe991729acdc854413ad737fe4` (log SHA-256 `050fd5f6b26c27e1fc792809c37184d93d73336aab6de770449a0c47ca40a781`); the final formatting change did not alter test logic. The final full verifier restored packages before running suites; any earlier no-restore invocation without a test summary is not treated as verification.

The existing account/factory screenshots beside the earlier implementation receipt are fixture-scoped layout evidence only; they do not prove operator isolation or connected-user acceptance. This guard changes no frontend assets. Browser visual-contract checks passed as part of the full run. No separate current-user visual acceptance was performed.

After adding this receipt and fixture copy, `npm run lint:docs` passed with zero issues and `npm run security:check` reported no leaks in the index or working tree.

## Main integration

On 2026-12-14, the candidate merged current `origin/main` at `11db9f5f98676b1f4567631d7c808d9d9d329533` using the ordinary merge commit `7f6d8e019acc8393a5c9d72e3556863ad5b5ce6c` (parents `39091e0d41c3763941e2e74aed7f21beffe305d2` and `11db9f5f98676b1f4567631d7c808d9d9d329533`). Main’s intervening changes included two issue-116 evidence documents and a shared private-framework-key test-fixture change. The candidate already contained that fixture change byte-for-byte, so the merge commit’s tree relative to its first parent adds only those two evidence documents. The merge resolution preserved the issue-119 project-access test setup, and the resulting `OwnerBoundaryTests.cs` blob is still `dd57fa2da9bd3a0f87bd659e56e428a5c9ea431a`, byte-identical to the file tested at `940ed89`. The production guard remains `8d858e207d806d2c03b5c23470ff0832925689db`; the ideas-route regression remains `b30d9db5c0b6db500c7e27db0d057000bf3f4cd0`. No source code changed relative to the fully tested candidate, so the full suite was not repeated for this merge. Hosted final-head CI remains pending the authorized coordinating agent.

## Relevant source and evidence hashes

These Git blob IDs bind the reviewed source and tests at the tested head:

| Path | Git blob |
| --- | --- |
| `src/Lhcc.Modules.Workspace/Identity/OwnerIdentity.cs` | `8d858e207d806d2c03b5c23470ff0832925689db` |
| `tests/Lhcc.Web.Tests/IdeaOperatorBoundaryTests.cs` | `b30d9db5c0b6db500c7e27db0d057000bf3f4cd0` |
| `tests/Lhcc.Web.Tests/OwnerBoundaryTests.cs` | `dd57fa2da9bd3a0f87bd659e56e428a5c9ea431a` |
| `tests/Lhcc.Web.Tests/OperatorAccessTests.cs` | `cc4d1cd480f956acaf4111eb79ff43684a738f90` |
| `tests/Lhcc.Runtime.Tests/EngineTests.cs` | `f6bdfe72aedf99226d6ad6c0ba1d11ad259ed040` |
| `fixtures/ComposedIdeaOperatorBoundaryTests.cs.txt` (SHA-256, not a Git blob) | `6ed5de24f377b9d5c026a3359fbeb31f7006e50d370a3de0baded11ac9dbde1a` |
