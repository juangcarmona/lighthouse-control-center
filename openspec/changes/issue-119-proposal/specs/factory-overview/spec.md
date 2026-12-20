## Purpose

Limit the overview and its counts to repositories the current operator is permitted to read.
<!-- pdac:cite id="ACT-OPERATOR" digest="sha256:3c7098ab0c9185df4aa56b88f3837b6aedf1f56362bb3a718e90260c531f47dd" -->
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac-scope: cited -->

## MODIFIED Requirements

### Requirement: Scoped filtering

The overview SHALL filter configured repositories to the caller's current read grants, retain permitted selection across refresh, and state the count scope. “All repositories” means all repositories granted to that caller.

<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="ACT-OPERATOR" digest="sha256:3c7098ab0c9185df4aa56b88f3837b6aedf1f56362bb3a718e90260c531f47dd" -->

#### Scenario: Filter survives successful and failed refresh

- **WHEN** a permitted configured repository is selected and observations refresh or collection fails without losing authority
- **THEN** selection persists, all sections/counts explain and retain that scope, and an unavailable permitted repository remains selectable alongside All repositories and every permitted configured repository

#### Scenario: Another operator's project is selected directly

- **WHEN** an operator submits a filter or direct request for a repository outside their read grants
- **THEN** no protected repository facts, names, counts or links outside those grants are returned
- **AND** the server does not treat browser filtering as authorization

### Requirement: Failed refresh retains stale evidence

On refresh failure, the overview SHALL retain the last view and observation times as stale only while the same identity, session, connection, and read scope remain valid. On authority loss it MUST clear affected records and derived counts.

<!-- pdac:cite id="QR-EXECUTION-SECURITY" digest="sha256:1c04a801f62645e0b690430a97f87331fcc4659c2730e87e7688f41bec43e0eb" -->
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

#### Scenario: Failed refresh and initial failure

- **WHEN** fetch or JSON refresh fails after a valid view with current authority, or before any valid observation
- **THEN** the previous permitted view, selection and observation times are retained and labeled stale in the first case, and no observation is available in the second; neither failure fabricates empty evidence or makes old timing newly observed

#### Scenario: Authority changes while refreshing

- **WHEN** the session, grant, source permission or source connection binding becomes invalid during refresh
- **THEN** affected records and derived counts are cleared and a late response from the old binding cannot restore them
- **AND** the explanation does not expose records or scope identifiers from another operator
