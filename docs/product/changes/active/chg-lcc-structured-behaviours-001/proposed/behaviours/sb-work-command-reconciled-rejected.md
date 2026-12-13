---
id: SB-WORK-COMMAND-RECONCILED-REJECTED
type: structured-behaviour
title: Reconcile an uncertain command to source rejection
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - A submitted work command has an uncertain outcome.
  - The operator can read the authoritative repository source.
when: The operator refreshes evidence for the original command.
then:
  - Source evidence identifies that original command as rejected.
  - The command outcome is updated without submitting it again.
  - The request is not shown as admitted work.
uses-terms: [TERM-WORK-COMMAND]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: RECONCILE-REJECTED
---

## Intent

Specify recovery from an uncertain submission when the source provides rejection evidence.

## Boundaries

Refreshing does not create, confirm, resume or retry repository work. No executable case is currently bound to this draft example.
