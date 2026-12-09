<!-- pdac-scope: cited -->

## Why

Issue #179 already has a source-bound current assessment, but Health explicitly has no retained engineering history. The operator needs to see how observed practices changed without converting missing evidence into a level or treating an old assessment as current certification.

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

## What Changes

- Add an operator-invoked, metadata-only practice collector using the existing source reader, public SDK evaluator and historical aggregator. Retain original assessment receipts and a bounded monthly projection in the existing private reporting directory.
- Add a permission-gated monthly history read. The web process remains a read-only consumer and never falls back to operator credentials.
- Extend project Engineering with a month selector, a historical practice-state timeline, exact test-count observations and a source table. Missing dates stay uncollected; incompatible scopes/definitions remain separate and levels are never averaged.
- Preserve the existing current-assessment action and its source/authority boundaries. No new scanner, level rule, automatic deletion, billing, provider execution or production deployment is introduced.

## Capabilities

### New Capabilities

- `practice-history`: retained, explainable engineering observations through the existing Health surface.

### Modified Capabilities

None.

## Impact

The increment uses the existing private reporting, source lease, SDK bridge and Lighthouse UI patterns. It adds a CLI entrypoint, a monthly GET query and a small browser component. No new dependency or persistent service is needed. Daily scheduling is documented but not activated by this change; collection cadence and connected-user acceptance stay explicit.
