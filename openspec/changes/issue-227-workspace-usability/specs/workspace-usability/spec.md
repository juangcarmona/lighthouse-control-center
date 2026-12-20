# Workspace usability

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

## ADDED Requirements

### Requirement: Continuous source-scoped workspace

The workspace SHALL lead with operational work, retain permitted source identity across views, explain board grouping and preserve reading/draft context within its verified scope. Display restoration SHALL NOT grant source action authority.

#### Scenario: Return while source refresh is slow

- **GIVEN** a protected document contains a recent matching display-only read context
- **WHEN** the operator returns to a saved view
- **THEN** the permitted previous projection is visible as stale while fresh source checks run
- **AND** unknown or denied source access does not become a successful empty collection

#### Scenario: Source identity or authority changes

- **WHEN** a source denies a repository, the owner session expires or the connected actor/scope changes
- **THEN** dependent cached display and drafts are removed and recovery is shown
- **AND** no cached eligibility enables a source operation

#### Scenario: Read and respond from a narrow layout

- **WHEN** the operator opens an issue from the board or list
- **THEN** context, next permitted actions and source evidence remain distinguishable
- **AND** navigation, a scoped draft and action confirmation remain usable by keyboard and at narrow widths
