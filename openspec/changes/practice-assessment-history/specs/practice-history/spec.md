## ADDED Requirements

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

### Requirement: Retain verified historical practice observations

The operator collector SHALL retain bounded SDK assessments and historical summaries with their exact source and definition identities in the private reporting store, without source mutations or current-certification claims.

#### Scenario: Collect and repeat

- **WHEN** the operator collects a supported practice assessment
- **THEN** its exact repository, commit, scope, run/attempt, source times and definition remain inspectable
- **AND** repeated source identities do not inflate samples, incompatible groups stay separate and conflicting receipts fail explicitly
- **AND** collection failure preserves previously retained files and no original archive is deleted

### Requirement: Read history under current source authority

Health SHALL read a bounded monthly practice history only under current repository authority and SHALL clear inaccessible observations after authority changes.

#### Scenario: Read a valid month

- **WHEN** the authorized operator reads a retained month
- **THEN** the source lease and repository/month/file bindings are verified before facts are returned
- **AND** the SDK recomputes the historical summary without authenticating it as current certification

#### Scenario: Missing storage or changed authority

- **WHEN** storage is absent, unsafe or malformed, or source authority changes
- **THEN** the affected result is unavailable or denied with a concrete reason
- **AND** missing observations never become zero and a late response cannot restore a previous account's facts

### Requirement: Explain historical practice states and measurements

The project Engineering view SHALL expose sampled practice states and supported test measurements with dates, units, scope, coverage, definitions and exact sources in the established Lighthouse interface.

#### Scenario: Inspect sparse history

- **WHEN** the operator reads a month with retained and uncollected dates
- **THEN** uncollected dates remain distinct from measured zero and no cadence or compatible trend is invented
- **AND** source inspection works with keyboard and touch in light/dark desktop and narrow layouts
- **AND** historical levels are never averaged or substituted for the current assessment
