# Issue context

<!-- pdac-scope: cited -->

## ADDED Requirements

### Requirement: Read ordinary source issues and conversation

LHCC SHALL allow the signed-in owner with verified configured-repository authority to open an ordinary issue by repository/number and read its description and paginated conversation with source identities, source times, observation time and collection bounds. A partial or unavailable collection SHALL NOT be presented as empty or complete.

<!-- pdac:cite id="FR-ISSUE-CONTEXT" digest="sha256:05e62d1262c9daf91927b0ef644a56b50f008072b42f55b371451e1bdb809bd7" -->

#### Scenario: Long ordinary issue without attention labels

- **WHEN** the owner opens an authorized ordinary issue containing more than one page of comments
- **THEN** its full body and first conversation page are readable and explicit load-more reads subsequent pages with source identities and honest coverage

#### Scenario: Refresh fails or authority is lost

- **WHEN** a temporary refresh fails
- **THEN** previous readable context retains source times and is marked stale
- **WHEN** owner or connected-user authority is lost
- **THEN** prior issue data is removed and further source reads stop

### Requirement: Distinguish and correlate lifecycle evidence

LHCC SHALL show issue state, lifecycle stage/result, requested command, execution, reservation and human wait as separate source-backed facts. Related results, runs/attempts, revisions, PRs, checks and artifacts SHALL preserve exact source association. Unsupported or unavailable verification SHALL remain explicit and SHALL NOT grant command authority.

<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->

#### Scenario: Successful execution publishes a blocked proposal

- **WHEN** an exactly associated source report records a blocked proposal and its GitHub workflow completed successfully
- **THEN** the issue view displays the blocked stage outcome separately from the successful workflow execution

#### Scenario: Artifact or association is unavailable

- **WHEN** an artifact is expired, oversized or inaccessible, or a recent run cannot be associated with the issue
- **THEN** missing evidence and limits are explained without asserting a successful result or substituting that run

### Requirement: Read safe context with keyboard and phone layouts

LHCC SHALL render source Markdown without executing source HTML, scripts, embedded forms or unsafe links, and SHALL preserve readable original content. Issue navigation, paging and refresh SHALL remain read-only and usable with keyboard and a narrow phone viewport.

<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

#### Scenario: Hostile content in a long conversation

- **WHEN** a comment contains executable HTML, unsafe links and long code
- **THEN** the source remains readable without execution or horizontal page overflow and keyboard users can reach context and evidence controls

## Related product grounding

<!-- pdac:cite id="UC-OPERATE-ISSUE" digest="sha256:125cec42bb77d281e22920ae2b491eb2f43afe7dfd5f0a700fd289842af11d62" -->

<!-- pdac:cite id="FR-ISSUE-CONTEXT" digest="sha256:05e62d1262c9daf91927b0ef644a56b50f008072b42f55b371451e1bdb809bd7" -->

<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->

<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->

<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
