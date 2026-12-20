# Tasks

<!-- pdac-scope: cited -->

## 1. Source metadata and projection parity

- [x] 1.1 Extend github.mjs with raw-token exact attempt validation and additive runAttempt/event projection; add tests/observation.test.mjs cases for 1/2, integral decimal/exponent forms, missing/null/string/boolean/nonpositive/fractional/out-of-range inputs and known/missing event. Verify the actual default-path JSON parser feeds collector serialization and raw `1.00000000000000001` yields null while existing source/read-only/unavailable/timing assertions remain intact.
- [x] 1.2 Add nullable observation fields and local exact JsonElement number validation in GitHubObservations.cs; extend only observation metadata fixtures/assertions in GitHubAuthorizationTests.cs. Verify the same raw JSON matrix through the real transport, observer and JSON serialization, with explicit nulls and all existing authority, coalescing, stale, cancellation and read-stop assertions unchanged.
- [x] 1.3 Update README.md with runAttempt/event field semantics, explicit unknowns and the retry-versus-recovery limitation. Verify documented examples match Node and .NET serialized cases and keep historical CLI authentication separate from the supported web adapter.

These tasks consume source evidence without inferring recovery or replacing source identity.
<!-- pdac:cite id="FR-RECOVERABLE-EXECUTION" digest="sha256:f42f8e7fdba3c3dd1788ef27963c92022798a531112e7f31470f796cb9d298f1" -->
<!-- pdac:cite id="BR-RECOVERABLE-EXECUTION" digest="sha256:e770e2f13015aa8dfe18212727b297e6b994a329c01228e018d0450b4f1f7045" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
<!-- pdac:cite id="TERM-EXECUTION-RUN" digest="sha256:642146e1d05adc446743fc42425532ad889bcc8ecb6b03d2e26fec133bb59ba6" -->

## 2. Shared run cards

- [x] 2.1 Add labeled attempt/event text and explicit unknowns in app.js's shared run card, retaining sourceKey and source link; change app.css/index.html only if needed for wrapping or explanatory text. Add browser metadata tests in observation.spec.mjs and update README.md's overview description in this slice. Verify known/missing values in running, queued/pending/requested, waiting, completed, unclassified and stale cards; attempt 2 must differ visibly from 1.
- [x] 2.2 Extend browser cases for hostile/long event text and attempt changes across refresh. Verify inert text, unchanged repository-bound links, source times, counts, filters, stale warnings, keyboard focus and accessibility in light/dark desktop and 390px layouts, preserving every existing assertion.

Presentation remains source-backed and keyboard-accessible; it gains no authority.
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

## 3. Candidate integration evidence

- [x] 3.1 Run the admitted `npm ci --ignore-scripts`, `env CI=true npm run verify:container` and `npx --yes --package=@fission-ai/openspec@1.15.0 openspec validate issue-99-proposal --strict --no-interactive` on the candidate. Verify retained receipts and the existing product citation check are successful; compare the diff with the exact allowlist and three metadata-test exceptions, preserving all other frozen inputs.
- [x] 3.2 Exercise the real app against the existing browser GitHub fixture for known/missing values and the actual unconfigured/unavailable path. Verify labeled screenshots/observations show correct metadata and unknown evidence; record explicitly that fixture evidence is not authenticated GitHub acceptance.
- [x] 3.3 Reconcile the delivered behavior with the delta and refresh affected citations only from current provider-generated payloads if needed. Verify exactly one scope declaration per document, all citations current and zero strict OpenSpec issues; preserve the diagnosed citation placement and record any design deviation without expanding #99.

These checks must preserve authentication, session, source authority and independent repository execution; no new credentials, gh, Docker socket or model enter the app.
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="QR-EXECUTION-SECURITY" digest="sha256:1c04a801f62645e0b690430a97f87331fcc4659c2730e87e7688f41bec43e0eb" -->
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->

## Candidate evidence

Managed command receipts and logs live under `/output/evidence/`. `npm-ci-2`, `verify-container-3`, `openspec-strict-1` and `runtime-unavailable-1` completed with exit 0. The full suite passed 42 Node tests, 112 web/.NET tests, 36 runtime tests and 18 browser tests; all 88 product citations were current and all nine documents classified. Existing styles already wrap hostile event text; no CSS or HTML change was needed. No implementation design deviation or citation refresh was needed.

Earlier attempts are retained: the first dependency installation was cancelled by the shell timeout, the first container check exhausted the temporary filesystem during restore, and the second caught a serializer-options analyzer error in the new tests. Download-cache cleanup and reuse of the framework's cached web serializer options resolved those failures before the successful complete run.

Browser screenshots named `fixture-*` are intercepted GitHub fixture evidence, not authenticated GitHub acceptance or human visual approval. `runtime/actual-unavailable-mobile.png` and its JSON observation exercise the existing server and real collector without interception or credentials. The default CLI parser test uses a temporary fake `gh` executable solely as a transport fixture; no application credential or dependency was introduced.

## Workflow follow-up

- The supplied plan is implemented; the checked tasks above refer only to recorded candidate evidence. The trusted host independently validates the candidate and its artifacts; this worker does not attest independent review.
- Require fresh host preflights, independent native candidate acceptance, full hosted forge CI including authenticated App/publication and host-only lanes, actual PR/head/base/merge receipts and post-merge acceptance before closure. Keep one shared correction and the original 6600-second route; operator-only success cannot replace a blocked native run.
- Archive only after the configured reviews, checks and citation validation pass. Do not claim #52/#57 completion or parent #88 qualification from this plan.
