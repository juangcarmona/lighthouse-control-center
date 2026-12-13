## Why

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

The current Health comparison requires reading every project's expanded monthly cards. The owner requested the compact project comparison and visual daily activity/wait exploration discussed after PR #275, retaining Lighthouse's shell and the existing measurement definitions.

## What Changes

- Lead with a compact project table, paired period counts and comparable daily-activity plots.
- Select one project to reveal its two periods, activity charts and elapsed-state bars on shared scales.
- Keep exact day/source navigation, unavailable data, sample denominators, partial windows, stale data and definition differences visible.
- Persist Impeccable's existing canonical-context repair and explicit manual-detector policy.

## Impact

This is a presentation change under FR-PROJECT-HEALTH, UC-INSPECT-PROJECT-SIGNAL and BR-EXPLAINABLE-SIGNALS. No collection, permission, metric, lifecycle, product-policy or architecture change is needed. Closure events and observed PR merges remain source observations; reservations remain elapsed issue time rather than active effort or implementation attribution. No production/deployment or autonomy measure is inferred.
