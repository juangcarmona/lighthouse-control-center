# Factory discovery design

<!-- pdac-scope: cited -->

## Source and server boundary

Add an internal query handler and protected GET routes inside the established workspace module. Only configured repositories are accepted. Recheck effective connected-user issue authority before any metadata or issue collection, use the mandatory atomic source request guard, and bind all returned records to connection scope/generation. There is no operator credential fallback. Disconnect/replacement cannot start a subsequent old-token read or return prior-scope rows.
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->

Read fixed GitHub repository/issue paths. Pages contain at most 25 source issue-shaped records, excluding PR records from issue results while preserving raw page coverage. Permit pages1–10 with an explicit Load more operation; the response cap remains2MiB and a request has a35-second budget. Reaching a bound leaves coverage incomplete. Title search and local filters cover collected rows only, prominently stated; exact-number search reads that ordinary issue directly across the selected configured repositories. No source query syntax comes from search text. A four-MiB retained browser collection bound rejects an entire further page, preserves prior rows and exposes incomplete coverage; it never silently drops a page or automatically retries it.

Accept an optional repository-to-default-branch configuration map while preserving existing repository-only configuration. A source default branch is a separate observed fact. Show configured/observed disagreement and unavailable values without changing registration or permissions. All source collection times, issue update times, page coverage and failures are independent fields. Missing authority clears related rows; transient failure retains explicitly stale same-scope display only, with current totals unknown.
<!-- pdac:cite id="FR-FACTORY-DISCOVERY" digest="sha256:4ebd9c84897af61f0fb570eaf7a91e17a230b13192f37d470f810cd1984e94f9" -->
<!-- pdac:cite id="FR-PROJECT-DISCOVERY" digest="sha256:f1a1225f722444996419d43f5ac024724da5c3b7b483cb3f89bbf9df295ed09b" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->

## Presentation and evidence

One page owns a bounded collection keyed by repository/issue ID. Both list and board apply the identical predicate. The board groups by open/closed source issue state; it never guesses a lifecycle from state. Source labels remain labels, including overlapping waits. Explicit per-issue evidence loading reuses #50's issue-page/evidence handoff and installed validator; validated report stages and exactly linked run statuses are historical associated evidence, never proof of a current reservation or command eligibility. Unread, unsupported or conflicting facts remain visible and filterable as unknown/multiple. Filtering incomplete evidence cannot prove absence.
<!-- pdac:cite id="FR-PROJECT-WORKSPACE" digest="sha256:eab73f74db4efcedc32801562aa4f0fa51525e56352d58360576e1cd0a235ba1" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->

Filters and view selection survive navigation/refresh through URL state. All cards open the same existing issue workspace. Project detail includes source metadata, collected work, source links and explicit health/configuration limitations; #57 supplies richer signals later. Add primary factory navigation to existing account/operations/issue pages without changing authentication callbacks.

Use existing Lighthouse tokens, semantic controls, visible focus and inert DOM text; no remote images or source HTML. Do not add drag-to-transition or a framework. Test keyboard and390px layouts. Physical-device proof remains unclaimed at the owner's instruction.
<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

## Trade-offs and verification

Explicit bounded REST pages reuse the installed transport and avoid a new query language/parser. A large source page can exceed the existing response limit; report it unavailable with a GitHub fallback, never empty. Collected-title search offers immediate useful discovery and states its limit instead of implying exhaustive source search. A future indexed source query can be a separate improvement if this bounded behavior proves insufficient.

Tests cover two repositories, ordinary/closed issues, PR exclusion, second page, exact issue outside the collection, invalid scope/page, source denial/failure, generation invalidation, metadata conflict and unknown evidence. Browser tests compare list/board results under combined filters, multiple waits/unknown stages, preserved navigation state, stale-vs-empty/failure, safe source text and keyboard/narrow layouts. Run npm run verify and existing hosted checks; independent planning and implementation reviews remain gates.
