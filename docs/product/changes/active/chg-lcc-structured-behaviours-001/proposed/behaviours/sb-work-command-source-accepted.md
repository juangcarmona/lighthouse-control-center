---
id: SB-WORK-COMMAND-SOURCE-ACCEPTED
type: structured-behaviour
title: Show source-confirmed command acceptance
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - A work command was submitted through its supported repository entrypoint.
when: The authoritative source confirms that it accepted the request.
then:
  - The accepted source identity and result are shown.
  - Source acceptance is not presented as execution completion, artifact approval or delivery.
uses-terms: [TERM-WORK-COMMAND, TERM-EXECUTION-RUN]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: SOURCE-ACCEPTS
---

## Intent

Keep authoritative admission evidence separate from the work that may follow it.

## Boundaries

This example does not prescribe downstream workflow states or claim that every accepted request creates an execution. No executable case is currently bound to this draft example.
