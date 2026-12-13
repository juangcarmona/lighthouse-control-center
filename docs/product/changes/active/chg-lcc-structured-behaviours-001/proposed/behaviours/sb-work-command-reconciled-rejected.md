---
id: SB-WORK-COMMAND-RECONCILED-REJECTED
type: structured-behaviour
title: Reconcile an uncertain command to source rejection
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - A submitted work command has an uncertain outcome.
  - The original request identity and intended effect are retained for reconciliation.
  - The operator can read the authoritative repository source.
when: The operator refreshes source evidence and checks whether it is explicitly correlated to that original request and effect.
then:
  - Only authoritative evidence explicitly correlated to the original request and confirming source rejection resolves it as rejected.
  - The request is not shown as accepted or admitted work.
  - If evidence is absent or cannot be correlated to the original request, the outcome remains uncertain and no replacement is submitted.
uses-terms: [TERM-WORK-COMMAND]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: RECONCILE-REJECTED
---

## Intent

Specify recovery from an uncertain submission when the source provides rejection evidence.

## Boundaries

Refreshing does not create, confirm, resume or retry repository work. No executable case is currently bound to this draft example.
