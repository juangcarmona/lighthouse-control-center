# Proposal

<!-- pdac-scope: cited -->

## Why

Issue #99 addresses ambiguous workflow evidence: a source run link does not distinguish its retry attempt or triggering event. Show those facts consistently without treating an observed retry as successful recovery.
<!-- pdac:cite id="FR-RECOVERABLE-EXECUTION" digest="sha256:f42f8e7fdba3c3dd1788ef27963c92022798a531112e7f31470f796cb9d298f1" -->
<!-- pdac:cite id="BR-RECOVERABLE-EXECUTION" digest="sha256:e770e2f13015aa8dfe18212727b297e6b994a329c01228e018d0450b4f1f7045" -->

## What Changes

- Add source `run_attempt` and `event` to collected run evidence, serialized as `runAttempt` and `event` in both projections. Missing or malformed values become explicit nulls, displayed as unknown.
- Validate the exact numeric source value before accepting an attempt; raw `1.00000000000000001` must remain unknown even when floating-point parsing would round it to 1.
- Show both facts as inert text in every existing run card, retaining the existing run source link and repository/run identity.
- Add focused Node, .NET metadata and browser coverage and update README.md; preserve all existing assertions and evidence limits.
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
<!-- pdac:cite id="TERM-EXECUTION-RUN" digest="sha256:642146e1d05adc446743fc42425532ad889bcc8ecb6b03d2e26fec133bb59ba6" -->

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `factory-overview`: add source attempt/event observation requirements and consistent known/unknown presentation; keep its fourteen existing requirements intact.

This is observable behavior, so a delta is required; do not set `skip_specs`. The source-bound host inventory lists delivery-verification, factory-overview, github-user-connection, identity-environments and owner-access. The relevant factory-overview and github-user-connection specifications were read in full. No connection or identity requirements change.

## Impact

Implementation is limited to `src/observation/github.mjs`, `src/Lhcc.Modules.Workspace/Source/GitHubObservations.cs` and `src/web/public/app.js`, with `src/web/public/app.css` and `src/web/public/index.html` only if needed for metadata text/layout. Documentation is limited to `README.md`; tests to `tests/observation.test.mjs`, `tests/browser/observation.spec.mjs` and metadata fixtures/assertions in `tests/Lhcc.Web.Tests/GitHubAuthorizationTests.cs`. Planning stays under this issue-specific root.

Only additive .NET observation mapping is authorized. No new package, request, endpoint, persistence, migration, execution control or credential is needed. Preserve authentication, sessions, token transport, permissions, cache behavior and source guards. Do not change workflows, policies, packages, deployment, runtime administration or other verification inputs.
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="QR-EXECUTION-SECURITY" digest="sha256:1c04a801f62645e0b690430a97f87331fcc4659c2730e87e7688f41bec43e0eb" -->

Repository execution remains independent of Lhcc. Keep keyboard access, visible focus and mobile layout; this bounded change does not claim complete phone-journey acceptance.
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

### Product impact and authority

Before drafting, compared #99 with the whole mounted product model and widened discovery using the host-prepared impact reports. The nine cited dependencies are FR-RECOVERABLE-EXECUTION, BR-RECOVERABLE-EXECUTION, BR-GITHUB-SOURCE, BR-EXPLAINABLE-SIGNALS, TERM-EXECUTION-RUN, CON-FACTORY-RUNTIME, BR-LAN-PRIVILEGE-BOUNDARY, QR-EXECUTION-SECURITY and QR-MOBILE-OPERATIONS. They ground the added observations and preserved boundaries; none is edited.

Checked direct/transitive neighbours and left out of delivery changes: UC-EXECUTE-WORK-UNIT and BC-EXECUTION retain their observation role; CON-TRUSTED-LAN and UC-ACCESS-FACTORY retain authenticated access; FR-RUNTIME-HEALTH, UC-MAINTAIN-RUNTIME and BC-RUNTIME-OPERATIONS gain no telemetry; FR-DELIVERY-EVIDENCE and BC-DELIVERY gain no delivery-verification feature; UC-SCHEDULE-WORK, FR-MULTI-PROJECT-SCHEDULING and BC-SCHEDULING gain no scheduling; FR-RETENTION-POLICY gains no retention feature. Work commands, authorization, human decisions, backlog, discovery, issue conversation, inbox, project signals and the wider journeys remain unchanged. Graph reachability is not permission to implement those neighbours.

Implements the already applied CHG-OBSERVE-REPOSITORY-WORKFLOWS-001 within ADR-0006 and the existing authenticated runtime view. No product-definition drift or new architecture decision is proposed. This does not complete #52/#57 or qualify parent #88.

### Completion boundary

See design.md and tasks.md for candidate checks. Completion requires focused regression evidence, unchanged safety assertions, complete admitted checks, current citations, independent native reviews, full trusted hosted CI, actual PR/head/merge and post-merge acceptance. Planning artifacts and prior failed runs are not delivery receipts.
