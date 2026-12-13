---
id: SB-WORK-COMMAND-RECONCILED-ACCEPTED
type: structured-behaviour
title: Reconcile an uncertain command to source acceptance
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - A submitted work command has an uncertain outcome.
  - The original request identity and intended effect are retained for reconciliation.
  - The operator can read the authoritative repository source.
when: The operator refreshes source evidence and checks whether it is explicitly correlated to that original request and effect.
then:
  - Only authoritative evidence explicitly correlated to the original request and confirming source acceptance resolves it as accepted.
  - The command outcome is updated without submitting the request again.
  - If evidence is absent or cannot be correlated to the original request, the outcome remains uncertain and no replacement is submitted.
uses-terms: [TERM-WORK-COMMAND, TERM-EXECUTION-RUN]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: RECONCILE-ACCEPTED
---

## Intent

Specify recovery from an uncertain submission using source evidence for the original request.

## Boundaries

Refreshing does not create, confirm, resume or retry repository work. No executable case is currently bound to this draft example.
