---
pdac-scope: cited
---

# Design

## Context

See proposal.md for motivation. The existing authenticated observation API supplies latest-20 workflow status/conclusion, exact run links, revision and timestamps. It supplies no comparable historical measurements. ADR-0006 keeps execution independent.

## Goals / Non-Goals

Use the shared native shell for fleet, project and signal routes. No collector, persistence, new metric, score, provider action or authority change.
<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

## Decisions

- Reuse account and observation GETs, not another backend. Validate current permissions, source scope and owner deadline; remove denied records. Only explicitly stale evidence retains its original time.
- Use the raw workflow status/conclusion assessment as the first signal. State that the source supplies no metric version or numeric unit. It is not deployment or delivery acceptance.
- Keep all four requested families visible. Name missing reports rather than inferring quality, autonomy or consumption. Link existing runtime inventory separately.
- Omit charts until #54 supplies comparable samples. A sequence of unrelated workflow runs is not a trend.
- Use native links, definition lists and the existing appearance controls with compact flat rows.
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->

## Risks / Trade-offs

- A polished page implies completeness → state bounds and unknown remainder at each level.
- Fixtures imply source acceptance → label demonstration evidence and require connected-source rehearsal.
- Version/history absent → explain the gap; do not create a definition authority.

## Migration Plan

No migration. Add routes and assets together; rollback removes only the new presentation. Preserve all existing API contracts.
