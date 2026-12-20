---
pdac-scope: cited
---

# Proposal

## Why

Juan needs to distinguish observed active workflows and source-labeled human waits at a glance, rather than interpret a mixed attention list and truncated execution history. Issue #90 delivers only the first read-only operational slice of #51, #52 and #57.
<!-- pdac:cite id="JRN-DAILY-FACTORY-OPERATIONS" digest="sha256:3117cd51de06b61608ff22f135691ae91fbf95e2b0addc6d7e3ca04154ab1c3f" -->

## What Changes

- Foreground all collected running, queued/pending/requested and waiting runs with repository, title, exact source status, revision, source link and available timing; retain completed runs separately.
<!-- pdac:cite id="FR-PROJECT-WORKSPACE" digest="sha256:eab73f74db4efcedc32801562aa4f0fa51525e56352d58360576e1cd0a235ba1" -->
- Add a prominent needs-info/waiting-review section, retaining source labels and age since issue update. Agent-working/ready alone are not human waits; preserve the collector's original attention facts.
<!-- pdac:cite id="FR-INTERVENTION-INBOX" digest="sha256:55ac1ddf76fc08814c75f2e2e996e599793905cbc1c5a259c26e5d35fe4cf93b" -->
<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->
- Add a repository filter retained across observation refreshes, stable source identities and keyboard-focus continuity. Explain the selected scope and counts.
<!-- pdac:cite id="FR-FACTORY-DISCOVERY" digest="sha256:4ebd9c84897af61f0fb570eaf7a91e17a230b13192f37d470f810cd1984e94f9" -->
- Expose observation time, bounded collection, unavailable timing, unknown repositories and stale refreshes without substituting zero or health claims for missing evidence.
<!-- pdac:cite id="FR-RUNTIME-HEALTH" digest="sha256:555ac9d38b44d047da6aa4ba888c4e1ec45191df1e68fdc533a8fbc902ca8a89" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
- Preserve safe links/text, native Lighthouse themes and keyboard/390px usability; extend the two admitted test suites, capture browser evidence and update README usage. This does not establish the full authenticated mobile journey.
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

## Capabilities

### New Capabilities

- `factory-overview`: bounded, read-only cross-repository workflow and human-wait observation, including scope, freshness, selection and accessible source inspection.

### Modified Capabilities

None. The mounted `openspec/specs/` inventory is empty except `.gitkeep`, consistent with the recorded initial provider inventory in `docs/delivery/evidence/issue-88/planning-prerequisites.json`. Fresh CLI discovery was not run here; no related existing specs require full reads. Behavior changes require `specs/factory-overview/spec.md`; do not set `skip_specs`.

## Impact

Production changes are confined to `src/observation/`, `src/web/` and `README.md`; test changes are confined to `tests/observation.test.mjs` and `tests/browser/observation.spec.mjs`. Add only run-start timing to existing observations; do not replace their shape, remove labels or infer run/issue associations. GitHub retains source authority. No dependency, credential, persistence or new endpoint is required.
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->

Preserve ADR-0006, independent repository execution, the configured allowlist, GET/HEAD boundary and shared bounded cache. No authentication change, mutation, embedded agent, scheduling or framework is introduced. The anonymous observer must remain non-privileged; this is not the protected operational workspace.
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

## Product discovery and boundaries

The previous plan compared the whole 71-artifact model to #90 and widened the seven issue-named artifacts with the host-prepared impact reports. This correction reread the index and relevant reports; it does not change that discovery or product scope. The impacted dependency set is JRN-DAILY-FACTORY-OPERATIONS, FR-FACTORY-DISCOVERY, FR-PROJECT-WORKSPACE, FR-INTERVENTION-INBOX, FR-RUNTIME-HEALTH, BR-EXPLAINABLE-SIGNALS, BR-GITHUB-SOURCE, BR-EXPLICIT-WORK-COMMANDS, QR-MOBILE-OPERATIONS, CON-FACTORY-RUNTIME and BR-LAN-PRIVILEGE-BOUNDARY, cited above. These are consumed, not altered.

Checked neighbours UC-EXPLORE-FACTORY, UC-RESOLVE-INTERVENTION and UC-MAINTAIN-RUNTIME for discovery, wait and missing-evidence context; their full journeys are not delivered. ACT-FACTORY-OWNER, ACT-GITHUB-BACKLOG, the bounded contexts and TERM-PROJECT/WORK-UNIT/EXECUTION-RUN/DELIVERY-EVIDENCE retain their existing definitions; no new domain model is introduced. Checked and excluded UC-ACCESS-FACTORY, UC-OPERATE-ISSUE, FR-AUTHORIZED-ENTRY, FR-ISSUE-CONTEXT, FR-ISSUE-CONVERSATION, QR-EXECUTION-SECURITY and CON-TRUSTED-LAN: authenticated commands/conversation remain on their separate protected path. Checked UC-INSPECT-PROJECT-SIGNAL, FR-PROJECT-HEALTH, FR-CONFIGURATION-DRIFT, BR-CAPACITY-DEFAULTS, BR-PRIORITY-DEFAULTS, BR-RECOVERABLE-EXECUTION, FR-RECOVERABLE-EXECUTION and FR-RETENTION-POLICY; trends, upgrades, capacity, recommendations, recovery and retention management remain excluded. Other graph neighbours concern intake, execution, delivery or authority, not additional work in this slice.

Product definition drift: none proposed. This is partial realization of the existing baseline, not a new Product Change or a claim of complete compliance with those broader requirements. No CHG overlay is created or applied. Search, boards, shared detail, resolving interventions, runner/session inventory and capacity remain later work; #49 future and all existing holds remain intact. Verification inputs, scripts, manifests, locks, workflows and provider-owned files remain frozen. Planning artifacts live only under this issue root.

## Delivery evidence

Implement in dependency order: additive collector timing and compatibility tests/README; native overview and browser tests/README; then full integration verification. All tasks stay unchecked at planning. The admitted commands, supplementary UI observations and later hosted verify are distinct future obligations in design.md and tasks.md. Independent plan/candidate acceptance and effective forge rules remain prerequisites; this plan grants no product, security, architecture, merge, release or deployment authority.
