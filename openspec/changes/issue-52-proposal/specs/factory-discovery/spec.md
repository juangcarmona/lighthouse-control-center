# Factory discovery

<!-- pdac-scope: cited -->

## Purpose

Find configured repository work through bounded source collections without granting execution authority.

<!-- pdac:cite id="FR-FACTORY-DISCOVERY" digest="sha256:4ebd9c84897af61f0fb570eaf7a91e17a230b13192f37d470f810cd1984e94f9" -->
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="FR-PROJECT-WORKSPACE" digest="sha256:eab73f74db4efcedc32801562aa4f0fa51525e56352d58360576e1cd0a235ba1" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->
<!-- pdac:cite id="FR-PROJECT-DISCOVERY" digest="sha256:f1a1225f722444996419d43f5ac024724da5c3b7b483cb3f89bbf9df295ed09b" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->

## ADDED Requirements

### Requirement: Authorized bounded discovery

The workspace SHALL read only configured repository identities and ordinary issues under current connected-user authority, preserving source identity, observation/update times, errors and collection coverage.

#### Scenario: Ordinary work beyond the first page

- **WHEN** two configured repositories include non-attention/closed issues and an ordinary issue beyond the first page
- **THEN** explicit paging exposes that issue with its source identity, title and state; PR records do not become issues
- **AND** title filters name their collected scope and an exact-number lookup reaches work outside the current pages

#### Scenario: Unknown or denied collection

- **WHEN** a collection fails, exceeds a bound or loses authority
- **THEN** the view distinguishes incomplete, unavailable and denied from a complete empty backlog, and prior identity data cannot survive source replacement

### Requirement: Consistent project views

The workspace SHALL apply the same combinable search/repository/state/stage/associated-run/human-wait filters to list and board, preserve navigation state and open the same issue workspace from either view.

#### Scenario: Unknown stage and several waits

- **WHEN** an issue has no verified stage, or has several source wait labels or report contexts
- **THEN** unknown/multiple evidence and every wait remain explicit; open/closed board grouping does not assign a lifecycle stage or resolve a wait
- **AND** navigation/filtering sends no source mutation, workflow dispatch or continuation

### Requirement: Inspectable project identity

The workspace SHALL show configured and observed repository/default-branch identity, source health and available metadata with scope/time and explicit missing/conflicting values.

#### Scenario: Missing or conflicting metadata

- **WHEN** discovery is incomplete or the source branch differs from configured identity
- **THEN** the project remains registered, shows the gap/conflict and blocks no unrelated read; missing health metrics never become zero or healthy

### Requirement: Accessible safe discovery

Discovery SHALL use inert source text, safe fixed-repository links, keyboard controls and usable narrow layouts, without becoming an execution dependency.

#### Scenario: Keyboard and narrow navigation

- **WHEN** the owner searches, loads another page, switches views and opens an issue using the keyboard or a390px browser
- **THEN** scope and focus remain understandable, text does not execute and the same issue context remains reachable
