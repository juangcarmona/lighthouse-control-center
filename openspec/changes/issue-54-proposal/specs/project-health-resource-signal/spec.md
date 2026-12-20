# Spec Delta

## Purpose

Show one exact Actions attempt's OpenCode output-token measure with its source and evidence limits.

<!-- pdac-scope: cited -->
<!-- pdac:cite id="UC-INSPECT-PROJECT-SIGNAL" digest="sha256:093d5d32237804a971d189d3074ea46fc2bc8d16e9b731307ad48145c955f52c" -->

## ADDED Requirements

### Requirement: Exact-attempt output-token observation

The system SHALL display `tokens.outputTokens` only from the supported OpenCode-native usage summary for the exact GitHub Actions run and attempt selected by the operator.

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->
<!-- pdac:cite id="TERM-HEALTH-MEASUREMENT" digest="sha256:b830117f98118d9b596ec1f2947dc1b2b292eafea90bed9645db61fed664c0b0" -->

#### Scenario: Matching observed telemetry

- **WHEN** the exact workflow run has one current, unexpired `lighthouse-telemetry-agent-<attempt>` artifact with the supported schema and complete correlation records matching that run and attempt
- **THEN** the detail shows the reported output-token count, repository/run/attempt, revision, source link, source update time and local observation time
- **THEN** it states that the value is not cost, billing, health or delivery acceptance

#### Scenario: Missing, expired or mismatched evidence

- **WHEN** current Actions authority is unavailable, the run attempt or artifact is missing/ambiguous/expired, either required member is missing, telemetry is partial, or any binding differs
- **THEN** output tokens remain unknown with an explanation; no zero, stale value or alternate credential is used

#### Scenario: Artifact bounds

- **WHEN** the archive is malformed, unsafe, oversized, or outside its 14-day retention
- **THEN** the source is unavailable and no artifact contents are projected

### Requirement: Pending resource families and history

The system SHALL keep unimplemented producer families, billing/cost and cross-run trends unknown.

<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

#### Scenario: No producer or comparable history

- **WHEN** a resource family has no accepted source contract or no retained compatible observations exist
- **THEN** its value or trend remains unavailable and is not rendered as zero or a composite score

### Requirement: Current authenticated source authority

The system SHALL read the exact run artifact only under current connected-user Actions-read authority and clear the private value when that identity or authority changes.

<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->

#### Scenario: Authority changes during read

- **WHEN** the connected account or its repository authority changes during a source read
- **THEN** the read is discarded and the prior private output-token value is cleared
