---
id: SB-WORK-COMMAND-SOURCE-REJECTED
type: structured-behaviour
title: Show source-confirmed command rejection
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - A work command was submitted through its supported repository entrypoint.
when: The authoritative source explicitly rejects the request.
then:
  - The rejection and source identity are shown.
  - The request is not presented as admitted work.
uses-terms: [TERM-WORK-COMMAND]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: SOURCE-REJECTS
---

## Intent

Make a source rejection distinguishable from a request that was admitted or merely failed to return a response.

## Boundaries

The example does not infer a rejection from timeout, absent evidence or a recent unrelated run. No executable case is currently bound to this draft example.
