# Spec Delta

## Purpose

<!-- pdac-scope: cited -->

Let admitted operators navigate from configured repositories to explained source-linked observations without implying unsupported health coverage.

## ADDED Requirements

### Requirement: Health preserves configured fleet scope

The workspace SHALL expose Health with every configured repository, project drill-down, collection bounds and observation age. Denied and unavailable evidence MUST remain distinct from a successful empty collection.
<!-- pdac:cite id="UC-INSPECT-PROJECT-SIGNAL" digest="sha256:093d5d32237804a971d189d3074ea46fc2bc8d16e9b731307ad48145c955f52c" -->

#### Scenario: Mixed fleet evidence

- **WHEN** repositories include readable, denied and unavailable sources
- **THEN** each remains navigable with explicit coverage and freshness and no overall healthy verdict

### Requirement: Source signals remain explainable

Health SHALL group source-linked, explained signals by family and expose missing evidence without fabrication.
<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

#### Scenario: Inspect a workflow observation

- **WHEN** the operator opens a collected workflow signal
- **THEN** its source status and conclusion, exact run link and metadata remain inspectable without implying deployment acceptance
- **THEN** Delivery, Engineering quality, Lighthouse adoption/autonomy and Resources distinguish supported observations from missing sources; details explain purpose, definition/version, unit, window, coverage, freshness, applicability and limitations using only supported fields

#### Scenario: No comparable samples

- **WHEN** the source supplies no comparable measurement series
- **THEN** no chart, score, copied threshold or fabricated zero appears and missing history is explained

### Requirement: Refresh retains source authority boundaries

Health refresh SHALL only read existing authorized projections. Lost authority MUST clear affected records. Temporary failure SHALL retain old evidence only with original timestamps and a stale warning.
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="FR-RUNTIME-HEALTH" digest="sha256:555ac9d38b44d047da6aa4ba888c4e1ec45191df1e68fdc533a8fbc902ca8a89" -->

#### Scenario: Permission loss

- **WHEN** source permission is denied or the account scope changes
- **THEN** earlier private records are removed and refresh never dispatches work

### Requirement: Health supports keyboard and mobile inspection

Health SHALL use the Lighthouse shell and remain keyboard reachable at desktop and 390px widths in light and dark appearance, including long names and textual evidence states. Demonstration evidence MUST be labelled.
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

#### Scenario: Narrow inspection

- **WHEN** an operator follows fleet, project and signal links at 390px
- **THEN** source text and controls remain usable without horizontal page overflow
