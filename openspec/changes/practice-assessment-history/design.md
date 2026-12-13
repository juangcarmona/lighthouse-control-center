<!-- pdac-scope: cited -->

## Context and scope

The admitted base is main `6745103d1a25b46b1b908e4377fee4fde52a4e7d`. The owner requested FF for #179 after selecting retained assessment history as the next increment. The existing #179 assessment remains intact; PR #201's producer-trust decision and new quality facets are outside this slice. No domain lifecycle transition applies; requirement-level verification cites the current product baseline.

<!-- pdac:cite id="FR-PROJECT-HEALTH" digest="sha256:69da1f100227df86cc26fdad78c38a336e38d039bdedc1c097a1b6a5f4e8dceb" -->

## Collection and retained truth

An explicit operator CLI invokes `readPracticeAssessment` with bounded GET-only `gh api` adapters: at most 64 source reads, 1 MiB per response/log and finite timeouts. Its identity, exact commit/run/attempt, definition, scope and observation time remain SDK-owned. Missing source evidence stays missing; failed collection cannot erase a previous projection. No prompts, raw logs or credentials enter the retained result.

Reuse the current Linux private-reporting pattern: absolute operator-owned 0700 directory, safe parents/no symlinks, pinned directory descriptor, 0600 exclusive files, immutable per-collection archive and atomic monthly projection. Do not delete receipts. Limit one month to 64 assessment receipts and 2 MiB. Validate repository/month bindings and call `aggregatePracticeHistory`; reject contradictory receipts. A repeated identical source context/commit/run/attempt is not a new execution or trend sample. Preserve retry attempts in original archives; the SDK determines the deduplicated historical summary. No expected cadence is declared, so sampling coverage stays unknown. If the same source identity produces a changed assessment, stop with an explicit conflict rather than silently rewriting history.

The monthly projection contains the original retained assessments and the shared historical summary; it is historical evidence, never current certification. Source timestamps remain distinct from collection time. An optional daily timer recipe uses this CLI; installation, activation and production retention remain separate operational steps.

## Read boundary

Add GET `/api/health/{owner}/{repository}/practice-history?month=YYYY-MM`. Use `OpenRepository` and the same current Actions/Contents capability requirements as current practices, before filesystem access. Read only the numeric-repository/month member under `SoFa:Reporting:Directory` with `PrivateJournalDirectory`. Enforce file/record/month/repository bounds, then recompute the SDK summary through the fixed tokenless bridge instead of trusting a supplied aggregate. Validate the source lease again before returning source-scoped facts. Missing/unsafe/unconfigured storage is unavailable; an empty collected population is not zero quality. No web write, credential fallback, new source grant or background request loop is added.

## Operate composition

Extend the established project Engineering section, retaining the current-assessment action. A compact month/read toolbar precedes: a labelled practice-state calendar/timeline, test counts on a zero-based shared scale when measured, and a native disclosure/table with collection/source dates, exact commit, state, scope, definition and source execution links. Direct text labels carry state meaning in both themes. Uncollected days are visibly different from measured zero; unsupported practices are not given numeric zero. Different scopes or definition versions are separate groups; no joined line implies compatibility. Select/focus a retained observation to inspect it without extra reads. Render desktop and 390px in both themes with keyboard and real coarse-pointer targets.

## Verification, risk and rollback

The confirmed slice estimate is 3 points: one collector/projection, one existing-boundary query and one established UI component; source evaluation, persistence primitives, contracts and theme already exist. Confidence is medium because source logs and private storage can be unavailable; these are explicit unavailable cases, not missing product policy. Readiness/plan and exact-head candidate require the configured separate reviewer. One shared correction round is allowed; escalate a new product/security decision or larger scope.

Tests cover SDK states and incompatible definitions; duplicate/retry/conflicting receipts; corrupted and cross-repository/month files; symlinks/modes, atomic failure preserving the prior file; denied source authority and late account responses; exact links, sparse sampling, zero versus absent, long labels, keyboard/touch and light/dark desktop/narrow. Keep existing safety assertions. Add a dedicated browser spec rather than weakening the existing Health suite; only its explicit historical-unavailable presentation assertion may be updated if necessary, with an equivalent unavailable-storage assertion retained. Run full `npm run verify`, final source-bound independent review and required CI before integration. Actual connected App-user acceptance and source diagnostic evidence remain distinct.

Rollback removes the optional collector invocation and candidate code; private original receipts remain untouched. Existing current practices and delivery history continue independently. Native unattended write paths do not admit this slice; the current session executes the canonical FF stages without modifying native policy, pauses or runner capacity. Merge is separately assessed against existing owner/delegated authority; no release or production operation is implied.
