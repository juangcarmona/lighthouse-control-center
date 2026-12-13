# Refinement record

## Sitting scope and source baseline

This refinement uses the existing `CHG-LCC-STRUCTURED-BEHAVIOURS-001`, based on `26ba59eb169312b70a34217062aea91178517288`. The complete canonical model under `docs/product/model/` was read. The installed ProductShape CLI is 0.26.1; the repository config selects v1alpha2. Baseline validation reports zero errors and four existing warnings in `chg-access-continuity-001`. The structured-behaviour change overlay validated before refinement with zero errors and zero warnings. After PR #269 merged at `26ba59eb169312b70a34217062aea91178517288`, the proposal base was refreshed; the canonical product model was unchanged.

The requested first semantic slice is `TERM-WORK-COMMAND`: its lifecycle tracks the preparation and source outcome of one explicit request. This does not create a second Lighthouse delivery-stage lifecycle, local scheduler, source authority, or runtime provider contract. Existing nine SB identifiers are preserved. Seven draft examples describe the new lifecycle transitions; no implementation or run evidence is claimed for them.

## Graph review

| Candidate | Relationship and impact | Classification | Decision in this slice |
| --- | --- | --- | --- |
| `TERM-WORK-COMMAND` | Direct dependants: `BR-EXPLICIT-WORK-COMMANDS`, `BR-LAN-PRIVILEGE-BOUNDARY`, `FR-AUTHORIZED-ENTRY`, `FR-ISSUE-CONTEXT`, `FR-ISSUE-CONVERSATION`, `FR-WORK-UNIT-SHAPING`, `QR-EXECUTION-SECURITY`, `QR-MOBILE-OPERATIONS`, `UC-OPERATE-ISSUE`; transitive reach includes intervention, execution, runtime and delivery artifacts. | Affected | Add `LC-WORK-COMMAND`; cite the lifecycle and draft scenarios through the relevant requirement overlays. Keep the command boundary distinct from source stages and execution. |
| `UC-OPERATE-ISSUE` | Directly governs the issue action flow and has `TERM-WORK-COMMAND`; its incoming requirements and daily-operations journey are affected. | Affected | Realize each proposed transition through this existing use case and its existing rules. Do not edit the accepted use case. |
| `BR-EXPLICIT-WORK-COMMANDS` | Governs source authorization, non-implication of admission, duplicate handling, and uncertain outcomes. | Affected | Use as lifecycle governance. Its accepted distinctions constrain the lifecycle. |
| `FR-AUTHORIZED-ENTRY` | Directly depends on the command and specifies authority checks, submission, source admission/rejection, correlation, uncertainty and recovery. | Affected | Overlay adds the lifecycle dependency and seven `scenario-ref` citations. Existing inline scenarios remain. |
| `FR-ISSUE-CONTEXT`, `FR-ISSUE-CONVERSATION`, `FR-FACTORY-DISCOVERY`, `FR-INTERVENTION-INBOX` | Existing bindings already cite these requirements for the nine behaviors. | Checked; cite the relevant draft examples | The four other functional requirement copies add `scenario-ref` relationships and preserve their prose scenarios. Together with `FR-AUTHORIZED-ENTRY`, five functional requirement overlays carry the scenario references. The security requirement remains canonical; its existing citation and digest are retained unchanged. |
| `TERM-MISSION`, `FR-ISSUE-CONTEXT`, `FR-EVIDENCE-CORRELATION`, `UC-VERIFY-DELIVERY` | Mission identity spans issue state, delivery stages, multiple attempts, approvals, checks and accepted outcomes. | Checked and excluded | A mission aggregate cannot be assigned one local lifecycle without collapsing GitHub issue state, Lighthouse stages, execution and delivery. A later pass may model an explicitly bounded source-owned concept if the evidence supports it. |
| `UC-RESOLVE-INTERVENTION`, `FR-INTERVENTION-INBOX` | A wait is a source-backed request with its own identity; it may resolve from refreshed source evidence without a Control Center action. The existing model does not define a separate intervention domain term. | Checked and excluded as a separate lifecycle | Keep pending/resolved/rejected/uncertain as source observations and behavior examples. The explicit reply-and-continue action can be a work command; it does not make the intervention itself a command. |
| `TERM-RUNTIME-OPERATION`, `BR-PROVIDER-OPERATIONS`, `UC-MAINTAIN-RUNTIME`, `FR-RUNTIME-PROVIDER-OPERATIONS` | These define a separate provider authority and mention pending, blocked, failed, uncertain and independently verified outcomes. | Checked and excluded from this slice | Runtime operations are a viable separate Product Change candidate, but their capability-specific asynchronous transitions and provider receipts need a bounded pass of their own. Reusing the command lifecycle would merge independent authority. |
| `CON-FACTORY-RUNTIME`, `BR-WORK-AUTHORIZATION`, `BR-SCHEDULER-SAFETY` | Explicitly assign delivery orchestration, scheduling, recovery and admission to repository workflows and independent runtimes. | Checked and excluded from modification | Preserve these constraints as boundaries; no Lighthouse stage or provider transition is added. |

The impact command reports structural reachability, not semantic authority. The classification above comes from reading the full model and the cited relationships; it does not automatically alter neighbouring artifacts.

## Draft lifecycle boundary

`LC-WORK-COMMAND` uses only states already supported by accepted product prose: selected intent, prepared request, submitted request, uncertain source outcome, confirmed source acceptance and confirmed source rejection. The seven transitions each have a trigger, actor, governing rule and realizing use case. “Source accepted” means the source accepted this request; it does not mean an execution completed, a proposal was approved, or delivery was accepted.

The draft marks no state terminal because source text does not settle whether the command lifecycle ends at source confirmation or continues to a downstream result. The draft also does not add expiry or cancellation states. Those choices remain open below.

## Behaviour, test and evidence matrix

| Slice | Requirement citation | Structured behaviour | Executable case binding | Evidence status |
| --- | --- | --- | --- | --- |
| Find ordinary repository issue | `FR-FACTORY-DISCOVERY` | `SB-FIND-REPOSITORY-ISSUE` (preserved) | Existing fixture and live prefixes | Existing bindings remain draft overlays; reports are partial per their limitations. |
| Partial issue collection | `FR-FACTORY-DISCOVERY` | `SB-PARTIAL-REPOSITORY-COLLECTION` (preserved) | Existing fixture and live prefixes | Existing bindings remain draft overlays; reports are partial per their limitations. |
| Read issue context | `FR-ISSUE-CONTEXT` | `SB-READ-ISSUE-CONTEXT` (preserved) | Existing fixture and live prefixes | Existing bindings remain draft overlays; conjunctive outcomes are not assumed complete. |
| Unavailable issue action | `FR-ISSUE-CONTEXT` | `SB-UNAVAILABLE-ISSUE-ACTION` (preserved) | Existing fixture and live prefixes | Existing bindings remain draft overlays; provider/source authority acceptance remains separate. |
| Ordinary issue comment | `FR-ISSUE-CONVERSATION` | `SB-ORDINARY-ISSUE-COMMENT` (preserved) | Existing fixture and opt-in live prefixes | Existing evidence distinguishes fixture, publication and recovery; no extra assertion is inferred. |
| Uncertain ordinary comment | `FR-ISSUE-CONVERSATION` | `SB-UNCERTAIN-ISSUE-COMMENT` (preserved) | Existing fixture and live recovery prefixes | Existing bindings separate lost-response evidence from no-resend reconciliation. |
| Explicit reply and continue | `FR-INTERVENTION-INBOX`, `FR-ISSUE-CONVERSATION` | `SB-EXPLICIT-QUESTION-CONTINUATION` (preserved) | Existing fixture prefix; no live case | No live source continuation evidence. |
| Unresolved intervention | `FR-INTERVENTION-INBOX` | `SB-UNRESOLVED-INTERVENTION` (preserved) | Existing fixture prefixes; no live case | No live source acceptance. |
| Anonymous denial | `QR-EXECUTION-SECURITY` | `SB-ANONYMOUS-WORKSPACE-DENIAL` (preserved) | Existing live anonymous-denial case | The existing report contributes its explicit assertions only. |
| Prepare command | `FR-AUTHORIZED-ENTRY` | `SB-WORK-COMMAND-PREPARED` (new draft) | None mapped | Untested; no run evidence. |
| Confirm and submit once | `FR-AUTHORIZED-ENTRY` | `SB-WORK-COMMAND-SUBMITTED` (new draft) | None mapped | Untested; no run evidence. |
| Source accepts request | `FR-AUTHORIZED-ENTRY` | `SB-WORK-COMMAND-SOURCE-ACCEPTED` (new draft) | None mapped | Untested; no run evidence. |
| Source rejects request | `FR-AUTHORIZED-ENTRY` | `SB-WORK-COMMAND-SOURCE-REJECTED` (new draft) | None mapped | Untested; no run evidence. |
| Submission outcome uncertain | `FR-AUTHORIZED-ENTRY` | `SB-WORK-COMMAND-UNCERTAIN` (new draft) | None mapped | Untested; no run evidence. |
| Reconcile to acceptance | `FR-AUTHORIZED-ENTRY` | `SB-WORK-COMMAND-RECONCILED-ACCEPTED` (new draft) | None mapped | Untested; no run evidence. |
| Reconcile to rejection | `FR-AUTHORIZED-ENTRY` | `SB-WORK-COMMAND-RECONCILED-REJECTED` (new draft) | None mapped | Untested; no run evidence. |

The existing nine bindings retain their previous run evidence and source citations. Their current mappings point to the matching proposed requirement copy and carry `acceptance: draft-overlay`; they do not upgrade historical reports or imply complete conjunctive coverage. The seven new bindings deliberately have no case prefixes. The reporter therefore identifies them as uncovered until tests and a run are added. No test implementation is part of this Product Change.

## Product documentation and writing coverage

Reviewed the complete canonical baseline under `docs/product/model/`, the two active Product Changes, the nine existing proposed behaviors, repository product entrypoint, test bindings/reporter/E2E source, and the product-related section of `tests/README.md`. The active access-continuity change and completed/rejected/superseded history are not rewritten. `tests/README.md` had a stale statement that the repository still used v1alpha1 and a disposable compatibility view; it now describes the configured v1alpha2 repository model and distinguishes the independently versioned Verification Evidence format.

The exact `plain-english` and `taste` skills were not found in the permitted installed skill locations. They were not used and remain prerequisites for the issue's requested full product-document rewrite. No toolkit skill, renamed copy, global install or substitute process was used. This slice keeps the touched draft language direct without claiming the missing skills were applied.

## Open questions

1. **Prepared-command expiry:** should a prepared intent remain available until explicit confirmation/discard, expire only when the source reports expiry, or use a defined local time limit? Each choice changes whether the operator can still confirm an old reviewed effect.
2. **Cancellation:** before submission, should cancellation simply discard the local prepared intent, create an auditable cancelled terminal state, or follow a source-defined cancellation capability? After submission, should cancellation be modelled only when the source exposes a confirmed cancellation result? No answer is recorded.
3. **Terminality:** does source-confirmed acceptance/rejection end the work-command lifecycle, with execution and delivery tracked separately, or does this lifecycle continue until a source-confirmed command effect is complete? The first keeps the command separate from its downstream work; the second needs a precise definition that avoids duplicating mission/run lifecycles. No answer is recorded.

## Readiness

The proposed overlay is reviewable and remains draft. All seven lifecycle transitions have draft behavior links, but none has an executable case or run evidence. The three product decisions above remain open. No Product Change is approved, applied or archived; no baseline file was edited.
