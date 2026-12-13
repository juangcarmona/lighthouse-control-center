# Design

<!-- pdac-scope: cited -->

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:00496ba5f763ca6f4062a45e000bda8fb429cfd674b0e638cd59fb3858449130" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:8b54c80507f22f6883aaad91a53f479da5892bcc8def4f0e836076d1cf2063d5" -->

## Context

See proposal.md for the bounded correction. Host-supplied source provenance is PR #201 at `8908a7761373a7b046917f0f5ead6c0ff4bcbf80`. The full bounded review includes an older metadata-only assessment; the current checkout already contains a producer, consumer, Health display and tests.

## Goals / Non-Goals

**Goals:** Reuse existing work, distinguish implemented checks from trusted acceptance, retain exact identity and unknown semantics, and make unfinished work reviewable.

**Non-Goals:** No quality threshold, additional facets, credential changes, independent scanning, source publication, merge, or invented #54 agreement.

## Decisions

1. Preserve the existing `coverage-evidence` capability instead of extending the workflow-observation capability. The latter describes collected run facts, not numeric measurements.
2. Retain the optional CI job and named scope: `SoFa.Web.Tests exercising SoFa.Modules.Workspace and SoFa.Web`, `coverage-lines-v1`, Coverlet 6.0.4/Cobertura. Normal verification remains authoritative; collection does not replace or gate it.
3. Use the connected account's Actions:read source as the producer boundary. Cross-check the selected run and artifact `workflow_run` metadata against the configured repository, source repository, run, attempt, source SHA and branch. For push/manual runs, bind the report ref and both report commits to the branch ref and run SHA. For pull requests, bind the source SHA to the associated PR head and run `head_sha`, while keeping the synthetic tested merge SHA distinct; until that tested SHA can be independently correlated with the run, show unknown with no percentage.
4. Preserve informational and unknown semantics. Correctly bound push/manual measurements may display, but they do not gate CI or certify engineering quality. Pull-request numeric acceptance and the agreed Health history interface remain pending. A local fixture pass establishes only the exercised source checks, not real-facet acceptance.
5. Keep current Health presentation provisional. The candidate exposes recent counts and run identity but has no accepted reusable detail/history contract or durable comparable-sample history. Do not substitute its project section for #54 agreement or assert historical acceptance.

## Required decisions and unfinished contract

- **#54 Health owner:** Which reviewed detail/history schema and history entry point should #156 use? This affects presentation and history work and is a blocker, not a deferrable design question.
- **PR tested-merge correlation:** Supply an authoritative mapping between the synthetic merge SHA tested by a pull-request workflow and that run. Until then, PR coverage remains unknown.
- Complete source-ref and exact-attempt verification using Actions:read run/artifact metadata, visible source age, and digest/retention handling. Artifact names and report claims alone cannot supply workflow identity.
- Specify and verify retry deduplication without erasing failures and history compatibility by scope, tool and definition; incompatible samples must show a break. No trend is accepted yet.

## Risks / Trade-offs

- [Pull-request source mistaken for tested merge] → Keep PR measurements unknown until the tested merge SHA is independently correlated with the run.
- [Unit tests mistaken for source acceptance] → Keep fixture results separate from a real repository-produced artifact and missing-facet acceptance.
- [Unreviewed history design] → Retain the explicit #54 question and leave dependent tasks pending.
- [Broader verification failure] → Retain complete command receipts and report failure rather than relaxing checks.

## Migration Plan

This correction adds planning only and preserves existing metadata and source bytes. No deployment or data migration is performed. The trusted host verifies head/discussion freshness and the candidate independently before any same-branch update; hosted CI and installed-runtime acceptance remain later work.
