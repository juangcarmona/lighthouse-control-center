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
  - The authoritative repository source has evidence explicitly correlated to the original request and intended effect that confirms source rejection.
when: The operator refreshes and reads that correlated source evidence.
then:
  - The command outcome is shown as source-rejected without resubmitting the request.
  - The request is not shown as accepted or admitted work.
uses-terms: [TERM-WORK-COMMAND]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: RECONCILE-REJECTED
---

## Intent

Specify recovery from an uncertain submission when the source provides rejection evidence.

## Boundaries

Without authoritative evidence correlated to the original request and intended effect, refresh leaves the command uncertain. It does not create, confirm, resume, retry or replace the request. No executable case is currently bound to this draft example.
