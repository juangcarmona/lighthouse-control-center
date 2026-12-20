# Find repository work

<!-- pdac-scope: cited -->

## Why

The authenticated observer only exposes attention items. The owner needs ordinary issues, search and project navigation that preserve source identity and explain incomplete collections. This implements the accepted CHG-AUTHENTICATED-OPERATIONS-001 baseline; no product-model edit is proposed.
<!-- pdac:cite id="FR-FACTORY-DISCOVERY" digest="sha256:4ebd9c84897af61f0fb570eaf7a91e17a230b13192f37d470f810cd1984e94f9" -->
<!-- pdac:cite id="FR-PROJECT-WORKSPACE" digest="sha256:eab73f74db4efcedc32801562aa4f0fa51525e56352d58360576e1cd0a235ba1" -->
<!-- pdac:cite id="FR-PROJECT-DISCOVERY" digest="sha256:f1a1225f722444996419d43f5ac024724da5c3b7b483cb3f89bbf9df295ed09b" -->

## What Changes

- Read configured repository identity/default-branch facts and explicit pages of ordinary issues, including closed and non-attention work.
- Search collected titles/identities and combine repository, issue-state, source-stage, associated-run and human-wait filters. Exact-number lookup reaches an issue outside the current collection. Display the search and pagination scope beside results.
- Share filters and issue destinations between a list and a board grouped by GitHub issue state. Stage and multiple human-wait facts stay separate; unread/unsupported evidence stays unknown.
- Reuse #50 for explicit evidence reads and shared issue detail. No automatic whole-backlog evidence crawl.
<!-- pdac:cite id="UC-EXPLORE-FACTORY" digest="sha256:433e0a0f49b7f43daf1ff32344d2b7050fe56a3c3b84925deeaea5098241153d" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

## Capabilities

### New Capabilities

- `factory-discovery`: authorized repository/issue discovery, consistent project list/board and explicit collection scope.

### Modified Capabilities

None. The bounded operational overview remains available unchanged.

## Impact

Workspace query adapters, existing server-side source guard, browser navigation, a discovery page and focused source/browser tests. Depends on #50 and #49; no application database, new service or mutation API. All eleven configured Done dimensions apply. Actual physical-phone rehearsal is owner-deferred and will not be claimed.
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->

## Product impact and drift

The ten cited artifacts govern this increment; the whole 71-file definition was inspected and structural impact was widened from the discovery/workspace requirements and signal rule. Actor/project/work/evidence terms and linked contexts remain unchanged. UC-OPERATE-ISSUE and FR-ISSUE-CONTEXT are consumed through #50. Command admission/conversation writes (#48), intervention resolution (#51), runtime/version signals (#57), ideas, metrics, priorities and scheduling were checked and excluded from this read-only increment. No product-definition drift identified. Missing health/configuration values remain explicit rather than delaying discovery.
