## ADDED Requirements

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

### Requirement: Retained delivery observations

Control Center SHALL show independently collected private delivery snapshots with source identity, collection time, version, window, coverage and drill-down. Snapshot reads SHALL require current repository authority. Missing or incomplete inputs SHALL remain visibly unavailable or partial.

#### Scenario: Inspect issue state history

- **WHEN** an authorized operator opens a collected period
- **THEN** daily activity and issue journeys show their retained sources, elapsed label-state durations and coverage
- **AND** time between close and reopen is excluded
- **AND** absent Lighthouse evidence does not establish human implementation or accepted delivery

#### Scenario: Source access is denied

- **WHEN** the current user loses repository or required pull-request read authority
- **THEN** no retained private snapshot is returned or reused as current evidence

#### Scenario: A collection is incomplete

- **WHEN** a page, timeline or retained measurement cannot be read completely
- **THEN** the affected coverage and limitation are visible
- **AND** missing activity is not charted as zero
