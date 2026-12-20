# Workspace usability

## Why

Issue #227 documents interrupted navigation, lost drafts and an operational workspace dominated by diagnostics. Juan authorized implementation in a dedicated worktree through a PR, with manual coordination. The audit and original prototypes are evidence, not production data.

## What Changes

- Make operational work the sign-in entry and offer a cross-project board over the existing source collection, with explicit source-label versus execution evidence.
- Restore bounded display projections from a server-verified current owner/connection context, refreshing source authority independently; never cache write eligibility.
- Preserve same-actor issue drafts, filters and reading context; lead with issue description.
- Unify mobile navigation, compact dates, shared stale warnings, collection paging and secondary view composition.
- Improve Health investigation using available source evidence, without new metrics or copied scores.

## Capabilities

### New Capabilities

- `workspace-usability`: coherent operational entry, bounded display continuity and accessible source-backed views.

### Modified Capabilities

None. Existing factory, issue operations, runtime and Health source contracts remain authoritative.

## Impact

Native browser assets, workspace document rendering, display-only source-scope receipts, browser/source regressions and revision-bound screenshots. No framework, dependency, authentication grant, workflow, scheduler or product-model change. The five-minute display receipt expires with the current owner/connection and never replaces source checks.

## Product grounding

The artifacts cited below define source identity, explainable board grouping, issue context, available health signals and authorization. Their impact neighbors include project/work/command terms, operator/use cases, source permissions, human decisions and delivery evidence. Those meanings remain unchanged. Provider administration, inferred schedules, aggregate health scores and missing source action permissions remain outside implementation authority. This implements existing intent; no product-definition drift or Product Change is proposed.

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
