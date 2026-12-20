## ADDED Requirements

<!-- pdac-scope: cited -->

### Requirement: Source run attempt evidence

Each collected run SHALL expose its source attempt as a known positive exact integer or explicitly unknown. A fractional numeric source value MUST NOT become known through rounding. Attempt metadata SHALL NOT replace run identity or establish successful recovery.

#### Scenario: Known attempts distinguish a retry

- **WHEN** GitHub supplies run_attempt 1 or 2 for an existing run
- **THEN** the projection preserves the known attempt and distinguishes 2 from 1 without changing repository/run identity or inferring recovery

#### Scenario: Missing and malformed source attempts

- **WHEN** run_attempt is absent, null, nonnumeric, nonpositive, fractional or not exactly representable in the projection
- **THEN** its projected attempt is explicitly unknown without coercion, a default first attempt or a nearest integer

#### Scenario: Fractional JSON must survive precision checks

- **WHEN** source JSON contains run_attempt as the numeric lexeme `1.00000000000000001`
- **THEN** both CLI and authenticated observation parsing paths retain the fact that it is fractional and project unknown, even if a floating-point parser would produce 1
- **THEN** exact integral numeric forms such as `1`, `1.0`, `1e0` and `2` remain known when representable
<!-- pdac:cite id="FR-RECOVERABLE-EXECUTION" digest="sha256:f42f8e7fdba3c3dd1788ef27963c92022798a531112e7f31470f796cb9d298f1" -->
<!-- pdac:cite id="BR-RECOVERABLE-EXECUTION" digest="sha256:e770e2f13015aa8dfe18212727b297e6b994a329c01228e018d0450b4f1f7045" -->
<!-- pdac:cite id="TERM-EXECUTION-RUN" digest="sha256:642146e1d05adc446743fc42425532ad889bcc8ecb6b03d2e26fec133bb59ba6" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

### Requirement: Source triggering event evidence

Each collected run SHALL expose its triggering event from GitHub as source text or explicitly unknown. Missing or malformed event evidence MUST NOT be inferred from other run facts.

#### Scenario: Known triggering event

- **WHEN** GitHub supplies a nonblank string event for a collected run
- **THEN** the projection preserves that event as source evidence associated with the same repository/run and existing source link

#### Scenario: Unknown triggering event

- **WHEN** event is absent, null, blank or not a string
- **THEN** event is explicitly unknown rather than inferred from workflow name, status, labels or attempt
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

### Requirement: Consistent safe run metadata presentation

The CLI snapshot, authenticated observation projection and every existing run-card category SHALL agree on known and unknown attempt/event evidence. The additions MUST preserve existing source, safety, accessibility, freshness and read-only boundaries.

#### Scenario: Serialized and displayed metadata agree

- **WHEN** a run with known or unknown attempt/event evidence is serialized or displayed in active, completed, unclassified or retained stale evidence
- **THEN** CLI and authenticated JSON include both fields with the same semantics, using null for unknown, and its card labels both facts with unknown where necessary
- **THEN** older snapshots missing these fields display unknown and the existing repository-bound run source link remains unchanged

#### Scenario: Safe metadata under refresh and filtering

- **WHEN** event contains hostile markup or long text, or an attempt changes while observations refresh or filters change
- **THEN** source text remains inert, layout remains usable in existing desktop/mobile themes, and keyboard focus follows the same run identity
- **THEN** source revisions, timestamps, work/wait groups, counts, filters, stale/unavailable evidence and existing accessibility behavior are preserved

#### Scenario: Metadata does not grant authority

- **WHEN** a client reads or refreshes run metadata with valid, lost or unavailable source authority
- **THEN** existing authentication/session, permission-before-cache, coalescing, invalidation and stale-evidence rules remain unchanged
- **THEN** observation introduces no source mutation, new credential, execution dependency or recovery claim; repository workflows retain execution authority
<!-- pdac:cite id="FR-RECOVERABLE-EXECUTION" digest="sha256:f42f8e7fdba3c3dd1788ef27963c92022798a531112e7f31470f796cb9d298f1" -->
<!-- pdac:cite id="BR-RECOVERABLE-EXECUTION" digest="sha256:e770e2f13015aa8dfe18212727b297e6b994a329c01228e018d0450b4f1f7045" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="QR-EXECUTION-SECURITY" digest="sha256:1c04a801f62645e0b690430a97f87331fcc4659c2730e87e7688f41bec43e0eb" -->
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->
