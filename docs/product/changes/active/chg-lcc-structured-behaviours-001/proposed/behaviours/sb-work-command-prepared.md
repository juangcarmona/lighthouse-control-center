---
id: SB-WORK-COMMAND-PREPARED
type: structured-behaviour
title: Review an explicit work command before confirmation
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - An operator is viewing identified repository work.
  - A source-supported action is available to that operator.
when: The operator selects the action to inspect its proposed effect.
then:
  - The repository target and intended source effect are shown before submission.
  - The command remains prepared until the operator explicitly confirms it.
  - No source mutation occurs during preparation.
uses-terms: [TERM-WORK-COMMAND]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: PREPARE
---

## Intent

Make the existing requirement to explain an action before its explicit submission independently reviewable.

## Boundaries

Preparation does not establish that the source accepted the command, that execution began, or that a later stage is authorized. No executable case is currently bound to this draft example.
