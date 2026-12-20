<!-- pdac-scope: cited -->
# Executed product-behaviour evidence for #116

The maintainer explicitly requested executed Playwright E2E based on structured behaviours on 2026-11-09. The current model contains requirement verification examples but no structured-behaviour artifacts. CHG-LCC-STRUCTURED-BEHAVIOURS-001 formalizes nine existing examples as a draft ProductShape overlay; accepted model files remain unchanged. Tests may execute those examples while reports retain the draft/accepted distinction. No new product semantics are introduced by this implementation plan.

<!-- pdac:cite id="FR-ISSUE-CONTEXT" digest="sha256:05e62d1262c9daf91927b0ef644a56b50f008072b42f55b371451e1bdb809bd7" -->
<!-- pdac:cite id="FR-ISSUE-CONVERSATION" digest="sha256:05c982cb8f3562b90ee02c80ac2685d989304e8e75382df7a01f9dac5bb59db4" -->
<!-- pdac:cite id="FR-FACTORY-DISCOVERY" digest="sha256:4ebd9c84897af61f0fb570eaf7a91e17a230b13192f37d470f810cd1984e94f9" -->
<!-- pdac:cite id="FR-INTERVENTION-INBOX" digest="sha256:55ac1ddf76fc08814c75f2e2e996e599793905cbc1c5a259c26e5d35fe4cf93b" -->
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

## Changes

Add a checked-in behaviour binding ledger with exact source hashes and existing fixture-backed Playwright case names. Annotate executed cases and emit a ProductShape-compatible verification report against baseline requirement digests, separately recording proposed example clauses and per-case limitations. Add a separate opt-in live Playwright configuration for the already configured development environment, using fresh sessions and real GitHub reads. Run canonical repository discovery, exact lookup, issue context, narrow layout and anonymous denial; probe actual comment eligibility and report a blocked positive journey honestly. No token/CLI substitution or implicit source write.

## Authorization and scope

The current operator grant explicitly permits these verification changes: tests/product-behaviours/**, tests/e2e/**, a separate playwright.e2e.config.mjs, browser annotations/config reporters where needed, one focused mapping test, package scripts and an exact YAML parser dev dependency only if existing package tooling cannot supply parsing. Existing regular verify commands and safety assertions remain intact; real-provider tests stay outside PR/push CI. The candidate cannot edit its own authority or change production/private credentials. The root records the grant in docs/delivery/plans/116-unattended-continuation.md.

## Product impact and neighbours

Inspected source requirements plus their `prodshape impact` neighbours: UC-OPERATE-ISSUE, UC-EXPLORE-FACTORY, UC-RESOLVE-INTERVENTION and their source/explicit-command/authorization rules. UI rendering and negative controls are consumer verification, not model acceptance. Runtime providers, health metrics, lifecycle execution, production custody and access-continuity proposal acceptance remain outside this slice.

## Verification and rollback

Use negative ledger examples for stale/missing sources and unmapped tests; run all browser cases with annotations and exact result mapping. Execute live reads using trusted HTTPS and a fresh Keycloak session, retaining safe post-auth screenshots and bounded receipts only; the separate live config MUST set `trace: 'off'`, `screenshot: 'off'` and `video: 'off'`, with no cookies, login traces, HAR, raw URLs with auth codes, or token payloads. Explicit screenshots may be captured only after successful authentication, never automatically on login failure. A missing source grant is an unresolved acceptance gate, not a skipped successful journey. Run product overlay validation, citations, full repository verification and exact-head CI. Revert additive harness/ledger/annotations and draft Product Change if needed; preserve existing application data and command receipts.
