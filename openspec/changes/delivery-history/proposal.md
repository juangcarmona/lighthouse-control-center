## Why

<!-- pdac-scope: cited -->

The operator needs retained delivery history in Control Center: daily repository activity, issue journeys, time in observed states and attributable Lighthouse executions. The current latest-20-run view and transient conversation history cannot answer those questions. This increment implements the existing explainable-signal intent, independently of the resource-signal candidate in #214 and of accepted-delivery/deployment producers in #157.

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

## What Changes

- Add an independently scheduled, read-only collector using the installed Lighthouse measurement definitions and frozen GitHub inputs.
- Retain private monthly snapshots and label-event journeys, with explicit inventory bounds, source times, definition versions and incomplete intervals.
- Extend Health Delivery with period selection, daily activity, time by observed state, issue drill-down and shared delivery/execution measurements.
- Read snapshots only after current connected-user repository and pull-request authority checks. The web app never falls back to operator credentials.

## Impact

Affected product meaning: FR-PROJECT-HEALTH, UC-INSPECT-PROJECT-SIGNAL and BR-EXPLAINABLE-SIGNALS. Inspected neighbours include BR-GITHUB-SOURCE, TERM-HEALTH-MEASUREMENT and BC-ENGINEERING-HEALTH. No lifecycle transition is performed: this is reporting over source events. Agent telemetry, accepted delivery, production deployment and existing issue controls retain their authorities. No Plain Concepts repository is changed.
