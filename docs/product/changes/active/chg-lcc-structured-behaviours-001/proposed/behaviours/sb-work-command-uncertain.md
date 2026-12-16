---
id: SB-WORK-COMMAND-UNCERTAIN
type: structured-behaviour
title: Preserve an uncertain work-command submission
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - The operator explicitly confirmed a work command.
  - The response does not establish whether the source accepted or rejected it.
when: The operator returns to inspect the command outcome.
then:
  - The outcome remains explicitly uncertain.
  - The original command identity and intended effect remain inspectable.
  - No replacement command is submitted automatically.
uses-terms: [TERM-WORK-COMMAND]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: RESPONSE-UNCERTAIN
---

## Intent

Preserve the distinction between an unknown source result and a source rejection, while preventing an implicit duplicate request.

## Boundaries

This example does not claim that a source write occurred or that it did not occur. No executable case is currently bound to this draft example.
