## Why

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

The operator can inspect one retained delivery month per project but cannot compare activity and waiting across the configured fleet. The next #54 increment presents two selected months together, initially November and December, using the existing private snapshots and permission checks.

## What Changes

- Add an explicit fleet delivery comparison read with two month selectors, daily activity strips, issue creation/closure observations, observed PR merges, SDK lead times and elapsed label-state totals.
- Link each period and day to the existing project journey view, preserving the selected month and day.
- Expose missing, partial, stale, ongoing and incompatible samples without fabricated zeros, trend percentages or inferred engineer/agent effort.

## Impact

Existing FR-PROJECT-HEALTH, UC-INSPECT-PROJECT-SIGNAL and BR-EXPLAINABLE-SIGNALS govern this read-only presentation. Collection, scheduling, persistence, authentication and shared metric definitions remain owned by their current components. No new product policy, deployment measure or architecture decision is introduced.
