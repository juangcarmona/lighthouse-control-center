# Source-backed intervention inbox

<!-- pdac-scope: cited -->

## Why

The factory views already expose bounded issue pages and historical execution evidence, but the owner still has to find each wait and open its context manually. Add the accepted intervention inbox so opening LHCC answers what needs information or a decision, with source identity, original times and visible collection limits.

## What changes

Add an authenticated `/workspace/attention` view using the existing configured-repository collection and shared issue reader. Start with read-only source observations without waiting for every write control. Source-labeled waits have a factual label reason and unknown question/owner until verified; a historical report is never presented as a current pending question. Once the shared #48/#47 adapter adopts the released Lighthouse issue-control contract, consume its current question, eligibility and receipt state in the same view. The inbox never evaluates admission policy or sends an independent command.

Stable source-request keys reconcile refreshes and keep distinct questions/reviews for one issue separate. Each row shows the issue/run, reason or verified question, source link, original source time, observation age, actor when explicitly known and current/partial/stale/unsupported state. Opening or commenting does not resolve it. Resolution or supersession needs refreshed source proof and keeps the historical context.

## Scope and dependencies

Depends on #50 for shared context/evidence and #48/#47 for supported actions and their receipts; #52 supplies the existing configured issue-page collector reused by this implementation. The stacked base includes #57 to preserve the current navigation/demo, without making runner inventory an inbox prerequisite. Lighthouse #119 publication/adoption is needed for the complete source-control path. Read-only delivery may precede that path; it cannot close the complete issue.

No notification service, new approval stage, local scheduler, automatic reply, local admission policy or new credential/persistence boundary. Accepted product artifacts are unchanged. ADR-0006 owns the execution boundary; ADR-0008 remains a proposed control design and is not asserted as accepted or implemented by this plan.

## Product basis

UC-RESOLVE-INTERVENTION, FR-INTERVENTION-INBOX, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS and BR-HUMAN-DECISION-BOUNDARIES already define this behavior. The completed authenticated-operations Product Change is the current traceability source; the issue's old reference to an active change needs correction. Planning and implementation remain separate from product acceptance, actual-user acceptance, merge and deployment.

<!-- pdac:cite id="UC-RESOLVE-INTERVENTION" digest="sha256:9ff0f76b061e1a3c8ca248b360bbf2a8d50398644c8a5c9ed7bfc8847acfec1c" -->
<!-- pdac:cite id="FR-INTERVENTION-INBOX" digest="sha256:55ac1ddf76fc08814c75f2e2e996e599793905cbc1c5a259c26e5d35fe4cf93b" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->
<!-- pdac:cite id="BR-HUMAN-DECISION-BOUNDARIES" digest="sha256:e18b9a12d0dd80fe7a4f5ee7e7acc6a6329a6c07ec87cb6a59813f1eaea450f9" -->
