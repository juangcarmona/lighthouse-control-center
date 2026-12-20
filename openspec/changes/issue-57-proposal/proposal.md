# Inspect runner registrations and repository adoption

<!-- pdac-scope: cited -->

## Why

The owner cannot see which runners are registered on this host, what GitHub reports for each configured repository, or which committed Lighthouse configuration a repository declares. Issue #57 explicitly requests this first overview before broader capacity/usage work.

## What Changes

- Add an authenticated, read-only Runtime view with explicit refresh and separate local-registration, GitHub-runner and committed-adoption sections.
- Read only operator-selected local sources. GitHub observations continue to require the current connected user's effective App/repository grant.
- Preserve source identities, exact repository-scoped joins, observation times, partial coverage, denied/unknown and conflicting values. Registration, process health, GitHub availability and capacity remain distinct.
- Link repository and runner settings; do not install, restart, dispatch, cancel or upgrade anything.

## Capabilities

### New Capabilities

- `runtime-inventory`: bounded authorized runner registration and committed-adoption observations.

### Modified Capabilities

None. Existing operations, issue reader and discovery semantics remain unchanged apart from navigation.

## Impact

Existing Workspace options/query handlers, one tokenless host reader, plain browser assets, source/browser tests and implementation documentation. Depends on #49 and the #50/#52 workspace stack. No framework, service, database, release or accepted-product edit. All eleven configured Done dimensions apply. This is the owner-requested first milestone, not completion of the future capacity, telemetry, reservation or usage criteria on #57.

## Product impact and drift

The 71-file accepted product definition was inspected in this delivery; #57 was widened through FR-RUNTIME-HEALTH impact and configuration-drift context. The cited requirements/rules support source-backed observation. Existing issue/command/authentication meanings stay unchanged. Shared telemetry is not reimplemented: process health, measured usage, queue decisions and leases remain unobserved until consumed through their source contracts. No product-definition drift identified. Physical-phone rehearsal is owner-deferred, not tested.

<!-- pdac:cite id="FR-RUNTIME-HEALTH" digest="sha256:555ac9d38b44d047da6aa4ba888c4e1ec45191df1e68fdc533a8fbc902ca8a89" -->
<!-- pdac:cite id="FR-CONFIGURATION-DRIFT" digest="sha256:07e8442d58dd535660ae6f96f4c2815dcc0e2331f5958fb00867abe05444b566" -->
<!-- pdac:cite id="UC-MAINTAIN-RUNTIME" digest="sha256:3f59de22de35a1875c32c4901ce7488c68bf32d878d0c62e2ca70fa12b38852b" -->
<!-- pdac:cite id="BR-CAPACITY-DEFAULTS" digest="sha256:24fdf64ce66a09fa35b21d0cbf75b7e38235f289cefdb30c1849981cc14f55fa" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->
