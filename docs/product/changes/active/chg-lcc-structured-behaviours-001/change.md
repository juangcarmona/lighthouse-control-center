---
id: CHG-LCC-STRUCTURED-BEHAVIOURS-001
type: product-change
title: 'Model explicit work-command outcomes and bind product behaviours'
status: draft
base-revision: '26ba59eb169312b70a34217062aea91178517288'
operations:
  add: [LC-WORK-COMMAND, SB-FIND-REPOSITORY-ISSUE, SB-PARTIAL-REPOSITORY-COLLECTION, SB-READ-ISSUE-CONTEXT, SB-UNAVAILABLE-ISSUE-ACTION, SB-ORDINARY-ISSUE-COMMENT, SB-UNCERTAIN-ISSUE-COMMENT, SB-EXPLICIT-QUESTION-CONTINUATION, SB-UNRESOLVED-INTERVENTION, SB-ANONYMOUS-WORKSPACE-DENIAL, SB-WORK-COMMAND-PREPARED, SB-WORK-COMMAND-SUBMITTED, SB-WORK-COMMAND-SOURCE-ACCEPTED, SB-WORK-COMMAND-SOURCE-REJECTED, SB-WORK-COMMAND-UNCERTAIN, SB-WORK-COMMAND-RECONCILED-ACCEPTED, SB-WORK-COMMAND-RECONCILED-REJECTED]
  modify: [FR-AUTHORIZED-ENTRY, FR-FACTORY-DISCOVERY, FR-INTERVENTION-INBOX, FR-ISSUE-CONTEXT, FR-ISSUE-CONVERSATION]
  remove: []
---

## Problem

The product model describes explicit issue commands, source admission and uncertainty, but does not yet give a domain lifecycle for one work-command request. Its verification scenarios also remain prose rather than links to the draft structured behaviours.

## Intended Product Outcome

The existing nine structured-behaviour identities remain intact and linked to their applicable requirement scenarios. A proposed work-command lifecycle and seven additional examples make preparation, explicit submission, source outcomes and reconciliation reviewable while preserving the authority boundary in the accepted model.

## Rationale

Issue #207 asks for lifecycle modelling and traceability from product outcomes through E2E tests and evidence. This draft formalizes only the command lifecycle already described by TERM-WORK-COMMAND, UC-OPERATE-ISSUE, BR-EXPLICIT-WORK-COMMANDS and FR-AUTHORIZED-ENTRY. It does not create another delivery lifecycle, authorize a source write, or imply that an unexecuted or fixture-only case has live acceptance.

## Affected Product Areas

TERM-WORK-COMMAND, UC-OPERATE-ISSUE and BR-EXPLICIT-WORK-COMMANDS supply the lifecycle subject and transition boundaries. FR-AUTHORIZED-ENTRY, FR-ISSUE-CONTEXT, FR-ISSUE-CONVERSATION, FR-FACTORY-DISCOVERY and FR-INTERVENTION-INBOX receive structured-behaviour citations. QR-EXECUTION-SECURITY retains its existing canonical citation and digest. Mission, intervention and runtime-operation lifecycles are assessed in proposal.md and are outside this bounded delta.

## Open Questions

Whether a prepared intent expires, whether cancellation is a local discard or a source-supported transition, and whether source confirmation terminates the work-command lifecycle remain unresolved. The draft records concrete alternatives in proposal.md and does not choose them. Test coverage also remains incomplete for the seven new examples.

## Product Acceptance

Review the lifecycle boundaries and open questions, confirm that all nine existing SB IDs are preserved, and verify that draft examples grant no new authority. Product approval/application, implementation, E2E execution, merge and live acceptance remain separate.

## Out of Scope

Lighthouse delivery-stage lifecycles; mission/execution, intervention and runtime-operation lifecycles; changed source permissions, consent, provider commands, production deployment, architecture changes, automatic approval, implementation of the proposed cases and direct editing of the accepted model.
