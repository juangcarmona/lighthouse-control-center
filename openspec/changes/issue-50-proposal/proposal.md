# Read one complete issue workspace

<!-- pdac-scope: cited -->

## Why

The operations overview cannot explain an ordinary issue, a long conversation or a blocked proposal. The signed-in owner needs that context inside LHCC before deciding what to request.

## What Changes

- Add an authenticated issue view and read API, reached by repository/number or an observed issue.
- Read the complete issue body and conversation through explicit bounded pages, with source IDs, times and incomplete/unavailable states.
- Present source-backed lifecycle reports, dispatches, reservations, related PRs/checks and bounded artifact summaries separately from GitHub workflow status. Preserve association and revision evidence; never select a run by recency.
- Retain stale context after temporary errors and erase it after authority loss or account changes.

## Capabilities

### New Capabilities

- `issue-context`: paginated source context and independently identified lifecycle evidence.

### Modified Capabilities

None. This implements the read/query part of accepted CHG-AUTHENTICATED-OPERATIONS-001. Existing owner admission and GitHub user authority remain #49.

## Impact

The existing .NET Workspace source adapter and browser assets gain an issue reader. No workflow, execution controller, source mutation, credential fallback or durable command journal is introduced. Commands stay #47/#48; inbox and boards reuse this view under #51/#52. The PR is stacked on #84 until that dependency passes its own gate.

## Product impact and drift

The unchanged full product baseline reviewed for #49 remains authoritative. Direct dependencies and the expanded FR-ISSUE-CONTEXT graph identify the artifacts cited below. TERM-WORK-UNIT, TERM-WORK-COMMAND, TERM-EXECUTION-RUN and TERM-DELIVERY-EVIDENCE distinguish displayed facts; ACT-FACTORY-OWNER and BC-BACKLOG-TRIAGE provide context. Execution, scheduling and production identity neighbours are inspected and unchanged. No product-definition drift is proposed.

Issue: <https://github.com/juangcarmona/lighthouse-control-center/issues/50>.

## Product grounding

<!-- pdac:cite id="UC-OPERATE-ISSUE" digest="sha256:125cec42bb77d281e22920ae2b491eb2f43afe7dfd5f0a700fd289842af11d62" -->

<!-- pdac:cite id="FR-ISSUE-CONTEXT" digest="sha256:05e62d1262c9daf91927b0ef644a56b50f008072b42f55b371451e1bdb809bd7" -->

<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->

<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->

<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
