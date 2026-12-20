# Design

## Composition

Reuse the existing factory reader for a Work board; keep issue state, source label hints and confirmed associated execution distinct. Empty or unread collections never claim successful emptiness. Scope and paging stay visible. The issue reader shows context before action controls and uses one scoped draft store, cleared on recognized source/actor change.

## Display continuity

Retain last successful read-authority receipts in the existing per-owner GitHub session, bounded to configured repositories. Protected document rendering emits only a recent matching scope/actor and readable repository list, after the owner gate. Receipt expiry is the earliest of five minutes, owner idle/absolute deadlines, GitHub verification age and token expiry. Denied reads remove receipts; account replacement/disconnection clears them. No receipt is persisted, and no server query or mutation trusts it for authorization.

The browser validates the document context before opening a bounded ten-minute saved projection. It marks restoration stale and refreshes independently. Source denial, actor/scope change and expiry clear dependent display and drafts. No protected cache opens from a storage-provided identity. Browser fixtures emulate the trusted document boundary explicitly; .NET tests cover real receipt validation.

## Drafts and navigation

One bounded sessionStorage draft per verified scope/actor/repository/issue, maximum ten drafts with a 24-hour upper lifetime and cleanup on authority loss. No command intent, token or confirmation is stored in the draft. Plain text is retained; existing prepare/confirm/source receipt behavior remains unchanged. Navigation/filter preferences live in the URL or session-scoped display projection.

## Verification

Meaningful source tests for expiry, denial and connection replacement; browser regressions for loading/stale/return/draft/mobile/date behavior. Run visual and full browser suites plus npm verify. Capture desktop/narrow and light/dark implementation screenshots; report fixture versus connected-user evidence.

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-FACTORY-DISCOVERY" digest="sha256:4ebd9c84897af61f0fb570eaf7a91e17a230b13192f37d470f810cd1984e94f9" -->
<!-- pdac:cite id="FR-PROJECT-WORKSPACE" digest="sha256:eab73f74db4efcedc32801562aa4f0fa51525e56352d58360576e1cd0a235ba1" -->
<!-- pdac:cite id="FR-ISSUE-CONTEXT" digest="sha256:05e62d1262c9daf91927b0ef644a56b50f008072b42f55b371451e1bdb809bd7" -->
<!-- pdac:cite id="FR-INTERVENTION-INBOX" digest="sha256:55ac1ddf76fc08814c75f2e2e996e599793905cbc1c5a259c26e5d35fe4cf93b" -->
<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->
<!-- pdac:cite id="UC-ACCESS-FACTORY" digest="sha256:a1636b3cd8f0bce9d58c51beca3b349491e8e1f50de2cd10366f9effc9ce46a7" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->
<!-- pdac:cite id="QR-EXECUTION-SECURITY" digest="sha256:1c04a801f62645e0b690430a97f87331fcc4659c2730e87e7688f41bec43e0eb" -->
