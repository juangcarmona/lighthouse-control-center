---
id: SB-WORK-COMMAND-SUBMITTED
type: structured-behaviour
title: Submit a work command only after explicit confirmation
status: draft
illustrates: [UC-OPERATE-ISSUE, BR-EXPLICIT-WORK-COMMANDS]
given:
  - A prepared command identifies its repository target and intended effect.
  - The operator still has current source authority for the action.
when: The operator confirms the prepared command.
then:
  - Current authority and dependent source state are checked again before submission.
  - The request is sent once through the supported repository entrypoint.
  - The command remains pending until authoritative source evidence establishes its outcome.
uses-terms: [TERM-WORK-COMMAND]
covers-transition:
  lifecycle: LC-WORK-COMMAND
  transition: CONFIRM-AND-SUBMIT
---

## Intent

Express the existing explicit confirmation and source-authority boundary for issue commands.

## Boundaries

A submitted request is not source acceptance, a correlated execution, approval or delivery. No executable case is currently bound to this draft example.
