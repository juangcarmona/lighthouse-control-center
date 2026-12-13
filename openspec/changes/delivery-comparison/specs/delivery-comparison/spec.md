## ADDED Requirements

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

### Requirement: Explainable fleet delivery comparison

Control Center SHALL compare two retained calendar periods across configured, authorized repositories using the existing source-bound snapshot boundary. Each period SHALL expose its actual window, age, definition, sample and coverage. Missing data SHALL remain distinct from zero observations, and unsupported comparisons SHALL not produce invented trends.

#### Scenario: Compare two periods

- **WHEN** an operator reads two selected delivery months
- **THEN** each readable project shows daily activity, issue creation and closure observations, observed PR merges, available SDK lead times and elapsed state totals
- **AND** a period or day opens the corresponding project history selection
- **AND** an ongoing, incomplete, stale or incompatible sample is explicitly identified

#### Scenario: A period is unavailable

- **WHEN** one retained month is absent or unreadable
- **THEN** that period explains the missing evidence while other authorized periods remain inspectable
- **AND** a failed reread removes superseded comparison values

#### Scenario: Authority changes during collection

- **WHEN** an account denial has no verified current scope or the acting account changes while comparison reads are pending
- **THEN** displayed comparison data is cleared and late responses cannot restore it

#### Scenario: One repository denies delivery access

- **WHEN** the delivery endpoint denies a project with an explicitly verified current scope, actor and repository
- **THEN** every selected period of that project becomes unavailable, including an earlier successful period
- **AND** other authorized projects remain inspectable and the denied project's remaining reads are skipped
