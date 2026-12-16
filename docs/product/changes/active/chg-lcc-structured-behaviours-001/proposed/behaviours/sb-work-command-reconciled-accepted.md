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
  - The authoritative repository source has evidence explicitly correlated to the original request and intended effect that confirms source acceptance.
when: The operator refreshes and reads that correlated source evidence.
then:
  - The command outcome is shown as source-accepted without resubmitting the request.
  - Source acceptance does not establish execution completion or delivery acceptance.
uses-terms: [TERM-WORK-COMMAND, TERM-EXECUTION-RUN]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: RECONCILE-ACCEPTED
---

## Intent

Specify recovery from an uncertain submission using source evidence for the original request.

## Boundaries

Without authoritative evidence correlated to the original request and intended effect, refresh leaves the command uncertain. It does not create, confirm, resume, retry or replace the request. No executable case is currently bound to this draft example.
