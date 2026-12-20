---
pdac-scope: cited
---

# Design

## Context

See proposal.md for authorization and motivation. Health already exposes project and exact-run routes. Workspace owns authenticated source reads under ADR-0006; this increment reuses those boundaries.

## Goals / Non-Goals

Expose a bounded snapshot on explicit request, not fleet-wide automatic collection. Do not request billing grants, identify runner capacity, mutate Actions or create a history store.
<!-- pdac:cite id="FR-RUNTIME-HEALTH" digest="sha256:555ac9d38b44d047da6aa4ba888c4e1ec45191df1e68fdc533a8fbc902ca8a89" -->

## Decisions

- Use one internal query and GET route, requiring current Actions-read permission without requiring Issues-read. Recheck live session/connection/generation before each request and publication. Two nonqueuing read slots and a 25-second budget bound concurrent collection. No new credential path or fallback.
- Repository snapshots read cache usage and the first 100 artifact records; exact attempts read the first 100 jobs. Never follow provider URLs or silently claim exhaustive pagination. Fixed API paths, transport byte limits and bounded projections constrain cost.
- Derive completed-job seconds only from valid ordered source start/completion timestamps. Attempt elapsed span requires a complete, nonempty set of completed intervals; parallel job seconds are not wall time. Missing intervals stay null. Do not substitute run updated_at for completion.
- Return each measure with its own availability, source, unit, definition, scope and observation time. Artifact bytes exclude expired records; malformed values prevent an exact total. Cache freshness is approximate (GitHub refreshes about every five minutes), not a billing period.
- Billing remains unsupported because this increment has no verified Plan authority or repository attribution. Public/private visibility and self-hosted labels are explanatory facts, not billing rates; neither duration nor zero reported billing proves zero host or model cost.
- Keep display data in memory only. Retain stale measures with original times only after a successful, scope-validated usage response confirms current Actions-read authority. Distinguish unverified authority from content-read failures; failed authority checks, unconfirmed responses, explicit authority loss or changed account clear the old usage sample. Do not introduce synthetic trends without retained comparable samples.
<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

## Risks / Trade-offs

- Partial pagination → show collected/source counts, never repository totals from the bounded artifact list.
- Runner labels are not billing authority → label self-hosted only when explicitly supplied; otherwise unknown.
- Credential-free fixtures cannot qualify the connected account → retain live-source acceptance as a separate installed-runtime requirement.
- Added evidence density → reuse Health disclosures and existing Lighthouse layout; verify desktop/narrow and both themes.

## Migration Plan

No migration. Deploy through existing reviewed delivery; rollback removes the new route and presentation. No source state is changed.
