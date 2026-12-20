# Intervention inbox

<!-- pdac-scope: cited -->

## ADDED Requirements

### Requirement: Observe source-backed intervention contexts without inventing current authority

The inbox SHALL identify bounded source-backed waits by stable source context, show their question or factual reason, original source and observation times and known actor, and keep unknown, stale, incomplete or unsupported context explicit. Repeated observations SHALL reconcile one context while separate requests for one issue remain distinct. Current question and action semantics SHALL come from the shared source contract.

#### Scenario: Only source labels are available

- **WHEN** a collected issue has a human-wait label without verified current question evidence
- **THEN** the inbox shows the source label reason with unknown question/actor/currentness and a shared-context link rather than inventing an approval or pending question

#### Scenario: Repeated and distinct contexts are observed

- **WHEN** refresh returns the same source request and another verified request for that issue
- **THEN** the original key is reconciled without duplication and the distinct context remains independently visible

#### Scenario: A response is unconfirmed

- **WHEN** a user views or comments on a wait or its explicit response is rejected, failed or uncertain
- **THEN** the inbox keeps it unresolved until fresh source proof confirms resolution or supersession and preserves the historical context

#### Scenario: Source authority or coverage is lost

- **WHEN** account/repository authority is denied, old-scope data arrives late, or collection is incomplete/unavailable
- **THEN** revoked context cannot reappear and missing local rows cannot establish source resolution

<!-- pdac:cite id="UC-RESOLVE-INTERVENTION" digest="sha256:9ff0f76b061e1a3c8ca248b360bbf2a8d50398644c8a5c9ed7bfc8847acfec1c" -->
<!-- pdac:cite id="FR-INTERVENTION-INBOX" digest="sha256:55ac1ddf76fc08814c75f2e2e996e599793905cbc1c5a259c26e5d35fe4cf93b" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->
<!-- pdac:cite id="BR-HUMAN-DECISION-BOUNDARIES" digest="sha256:e18b9a12d0dd80fe7a4f5ee7e7acc6a6329a6c07ec87cb6a59813f1eaea450f9" -->
