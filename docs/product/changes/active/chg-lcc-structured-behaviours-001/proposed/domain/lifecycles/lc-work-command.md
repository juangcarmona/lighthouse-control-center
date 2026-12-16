---
id: LC-WORK-COMMAND
type: domain-lifecycle
title: Prepare and resolve an explicit work command
status: draft
subject: TERM-WORK-COMMAND
uses-terms: [TERM-WORK-UNIT, TERM-EXECUTION-RUN]
states:
  - id: INTENDED
    title: Intended
    initial: true
  - id: PREPARED
    title: Prepared for explicit confirmation
  - id: SUBMITTED
    title: Submitted with source outcome pending
  - id: UNCERTAIN
    title: Source outcome uncertain
  - id: SOURCE-ACCEPTED
    title: Source acceptance confirmed
  - id: SOURCE-REJECTED
    title: Source rejection confirmed
transitions:
  - id: PREPARE
    title: Prepare the selected source action
    from: [INTENDED]
    to: PREPARED
    trigger: The operator selects an available source action and reviews its target and intended effect before submission.
    initiated-by: [ACT-OPERATOR]
    governed-by: [BR-EXPLICIT-WORK-COMMANDS, BR-WORK-AUTHORIZATION]
    realized-by: [UC-OPERATE-ISSUE]
  - id: CONFIRM-AND-SUBMIT
    title: Confirm and submit once
    from: [PREPARED]
    to: SUBMITTED
    trigger: The operator explicitly confirms after current authority and dependent source state are rechecked, and the request is sent through the supported source entrypoint.
    initiated-by: [ACT-OPERATOR]
    governed-by: [BR-EXPLICIT-WORK-COMMANDS, BR-WORK-AUTHORIZATION]
    realized-by: [UC-OPERATE-ISSUE]
  - id: SOURCE-ACCEPTS
    title: Record source-confirmed acceptance
    from: [SUBMITTED]
    to: SOURCE-ACCEPTED
    trigger: The authoritative repository source provides evidence that it accepted the submitted request.
    initiated-by: [ACT-GITHUB-BACKLOG]
    governed-by: [BR-EXPLICIT-WORK-COMMANDS, BR-GITHUB-SOURCE]
    realized-by: [UC-OPERATE-ISSUE]
  - id: SOURCE-REJECTS
    title: Record source-confirmed rejection
    from: [SUBMITTED]
    to: SOURCE-REJECTED
    trigger: The authoritative repository source explicitly rejects the submitted request.
    initiated-by: [ACT-GITHUB-BACKLOG]
    governed-by: [BR-EXPLICIT-WORK-COMMANDS, BR-GITHUB-SOURCE]
    realized-by: [UC-OPERATE-ISSUE]
  - id: RESPONSE-UNCERTAIN
    title: Preserve an unknown source outcome
    from: [SUBMITTED]
    to: UNCERTAIN
    trigger: The response does not establish whether the authoritative source accepted or rejected the submitted request.
    initiated-by: [ACT-OPERATOR]
    governed-by: [BR-EXPLICIT-WORK-COMMANDS, BR-WORK-AUTHORIZATION]
    realized-by: [UC-OPERATE-ISSUE]
  - id: RECONCILE-ACCEPTED
    title: Reconcile to source-confirmed acceptance
    from: [UNCERTAIN]
    to: SOURCE-ACCEPTED
    trigger: A read of the authoritative source identifies the original request as accepted.
    initiated-by: [ACT-OPERATOR]
    governed-by: [BR-EXPLICIT-WORK-COMMANDS, BR-GITHUB-SOURCE]
    realized-by: [UC-OPERATE-ISSUE]
  - id: RECONCILE-REJECTED
    title: Reconcile to source-confirmed rejection
    from: [UNCERTAIN]
    to: SOURCE-REJECTED
    trigger: A read of the authoritative source identifies the original request as rejected.
    initiated-by: [ACT-OPERATOR]
    governed-by: [BR-EXPLICIT-WORK-COMMANDS, BR-GITHUB-SOURCE]
    realized-by: [UC-OPERATE-ISSUE]
---

## Purpose

Show the source-backed outcome of one explicit work command from reviewed intent through submission and source confirmation or uncertainty.

## Invariants

- Issue state, Lighthouse delivery stage, command request, source admission, execution run, human wait, approval and published result remain distinct facts.
- A prepared command has not been submitted. Viewing, refreshing or reopening it does not submit it.
- Submission requires explicit operator confirmation, current source authority and the supported repository entrypoint.
- An uncertain response never means that the source did nothing. Reconciliation reads the same request and cannot silently submit a replacement.
- Source acceptance does not approve the request's future output or authorize another delivery stage.
- Execution progress and delivery results remain owned by and observed from their source workflows; this lifecycle does not model them.

## State Semantics

- **Intended** records the operator's selected action before source submission.
- **Prepared** records the action and its described effect while awaiting explicit confirmation; no source mutation has occurred.
- **Submitted** records that the confirmed request was sent and its authoritative outcome is not yet known.
- **Source outcome uncertain** records that available evidence cannot establish acceptance or rejection. The original request identity is retained for reconciliation.
- **Source acceptance confirmed** records an authoritative acceptance of the request. It does not establish execution completion, approval or delivery.
- **Source rejection confirmed** records an authoritative rejection. It does not imply that work was admitted.

The draft intentionally marks no state terminal. Existing product intent distinguishes a command from its downstream execution but does not decide whether source confirmation closes this command lifecycle. Expiration and cancellation semantics are also unresolved and appear in the Product Change's open questions.

## Transition Semantics

Preparation shows the source target and intended effect without a write. Submission follows explicit confirmation and a fresh authority/state check. The source determines acceptance or rejection. A missing or ambiguous response becomes uncertain; only source evidence about the original request can reconcile that state. No transition authorizes retry, continuation, execution, approval or infrastructure work by itself.

## Boundaries

This lifecycle covers a `TERM-WORK-COMMAND` submission only. It does not represent GitHub issue open/closed state, Lighthouse's refine/propose/implement/integrate/review stages, a mission's aggregate history, an execution run, a human intervention request, or a runtime-provider operation. Ordinary comments are not work commands unless the supported source contract makes the explicit reply-and-continue effect part of the request. The lifecycle is proposed product intent; it is not implemented or accepted.
