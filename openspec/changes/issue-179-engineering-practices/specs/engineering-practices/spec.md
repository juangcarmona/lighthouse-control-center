<!-- pdac-scope: cited -->

## ADDED Requirements

### Requirement: Explain an engineering assessment through its source

Health SHALL present Lighthouse-evaluated practices and levels with source identity, scope, freshness, applicability and enforcement. Unverified evidence SHALL NOT imply a passing gate or L0.

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

#### Scenario: Tests pass while other practices have no source

- **WHEN** the operator reads an exact source-bound passing test suite without the other required controls
- **THEN** its test measurement and enforcement are shown separately and the overall level remains unverified with the missing controls named

#### Scenario: Source is unavailable or stale

- **WHEN** a log expired, a definition changed, a ref or attempt mismatches, or evidence exceeds the catalog age limit
- **THEN** Health preserves the applicable unavailable, missing or stale state and does not infer a current passing gate

#### Scenario: Current authority is lost

- **WHEN** the connected user's repository authority or account scope changes during a read
- **THEN** no previous or in-flight practice facts are exposed under the changed scope

#### Scenario: An executable command is only documented

- **WHEN** a supported npm command appears inside a YAML literal but the actual executed step only prints a test summary
- **THEN** that text cannot establish a test observation or certify the control

#### Scenario: An exact log cannot be read

- **WHEN** the declared test producer has an expired or inaccessible execution log
- **THEN** the evidence is unavailable rather than an absent producer

#### Scenario: A repeat read fails

- **WHEN** an explicit practice read fails after a previous assessment was saved
- **THEN** reloading the project or returning to the fleet cannot restore that superseded assessment

#### Scenario: Inspect practices on a narrow screen

- **WHEN** the operator opens practice details at 390px in either appearance
- **THEN** the same state, gaps and source links are keyboard accessible without horizontal page overflow
