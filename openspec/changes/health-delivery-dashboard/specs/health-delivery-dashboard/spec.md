## ADDED Requirements

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

### Requirement: Visual exploration of retained delivery observations

Health SHALL present a compact repository comparison and reveal one selected project's two retained periods without altering their metric or authority definitions. Activity and elapsed-state charts SHALL preserve exact source navigation, comparable scales, visible populations and the distinction between zero and unavailable observations.

#### Scenario: Select a project

- **WHEN** an operator selects a repository from the loaded comparison using the keyboard
- **THEN** only that project's two-period detail is displayed and its heading receives focus
- **AND** selection performs no additional source reads

#### Scenario: Inspect activity and waiting

- **WHEN** an operator compares the selected project's activity and elapsed-state charts
- **THEN** both periods use the same event scale and the same elapsed-time scale respectively
- **AND** a daily event opens the existing exact month/day history selection
- **AND** incomplete days, unavailable states and uncollected periods never become zero

#### Scenario: Lose source authority

- **WHEN** account authority changes during a comparison read
- **THEN** both the compact observations and every selected or hidden project detail are cleared
- **AND** a late response cannot restore them

#### Scenario: Explore a daily series

- **WHEN** an operator selects events, creations or closures
- **THEN** the charts reuse the retained summaries without another source read
- **AND** both periods align on calendar-day positions without filling the uncollected remainder with zeros
- **AND** keyboard inspection and the daily-value table expose exact counts and the existing day source link

#### Scenario: Compare elapsed states

- **WHEN** an operator compares elapsed issue-state time
- **THEN** each row names its state and shows both months on a shared zero-based scale with direct numeric values
- **AND** unavailable state totals have no bar and remain distinct from observed zero
