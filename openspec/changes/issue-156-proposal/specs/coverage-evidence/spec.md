# Coverage evidence spec delta

<!-- pdac-scope: cited -->

## Purpose

Explain repository-produced coverage for a declared scope using exact source identity, without turning absent evidence into a passing quality verdict.

## ADDED Requirements

### Requirement: Coverage binds a report to the repository Actions execution

Reports MUST match the configured repository and completed Actions run/attempt. Missing or mismatched identity SHALL remain unknown, never zero or passing. Coverage MUST NOT gate CI.
<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

#### Scenario: Repository run and artifact metadata match

- **WHEN** Actions:read run and artifact metadata match the configured repository, source repository, run ID and attempt
- **THEN** their report may proceed to source-ref validation

### Requirement: Branch reports bind the source ref to the tested revision

For `push` and `workflow_dispatch`, `sourceHeadCommit`, `testedCommit`, workflow `head_sha` and artifact `head_sha` MUST agree. The report ref MUST equal `refs/heads/<head_branch>`. Missing, unsupported or mismatched revisions SHALL be unknown.

#### Scenario: Exact branch execution and artifact

- **WHEN** a branch report's ref and commits match its verified run and artifact metadata
- **THEN** coverage may display as an informational measurement

### Requirement: Pull request source and tested revisions remain distinct

The source commit MUST match the run's single associated PR head SHA and run `head_sha`. The tested merge commit is distinct; until it can be authoritatively correlated with the run, PR coverage SHALL remain unknown, never zero or passing.

#### Scenario: Tested merge revision is not correlated

- **WHEN** the report describes a pull request whose source SHA is verified but whose tested merge SHA cannot be independently correlated with the run
- **THEN** coverage remains unknown with no percentage or accepted measurement

#### Scenario: Missing or ambiguous source revision

- **WHEN** a pull request has no single associated head, or the event does not provide a supported source-to-tested binding
- **THEN** coverage remains unknown
