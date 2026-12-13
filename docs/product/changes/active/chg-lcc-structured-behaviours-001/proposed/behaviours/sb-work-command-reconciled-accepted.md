---
id: SB-WORK-COMMAND-RECONCILED-ACCEPTED
type: structured-behaviour
title: Reconcile an uncertain command to source acceptance
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - A submitted work command has an uncertain outcome.
  - The operator can read the authoritative repository source.
when: The operator refreshes evidence for the original command.
then:
  - Source evidence identifies that original command as accepted.
  - The command outcome is updated without submitting it again.
  - Any subsequent execution or delivery evidence remains a separate fact.
uses-terms: [TERM-WORK-COMMAND, TERM-EXECUTION-RUN]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: RECONCILE-ACCEPTED
---

## Intent

Specify recovery from an uncertain submission using source evidence for the original request.

## Boundaries

Refreshing does not create, confirm, resume or retry repository work. No executable case is currently bound to this draft example.
