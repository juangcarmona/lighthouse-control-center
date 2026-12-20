---
title: Quality requirements
arc42-section: "10"
description: Quality goals and concrete scenarios for evaluating them.
---

# 10. Acceptance scenarios

Stop Lighthouse Control Center and run repository refinement: the workflow must publish its result. Refresh an inaccessible repository: the observer must report unavailable evidence. Inspect a run: preparation, execution, validation, publication and cleanup must be distinguishable. Change the issue during execution: publication must stop. A read refresh must never dispatch or cancel work.

<!-- pdac:cite id="QR-EXECUTION-RECOVERY" digest="sha256:2dce386885aaa78963fbabc5054b1967c985cda377ca2b4e6e30dff6a028d10d" -->

See [ADR-0006](../09-architecture-decisions/0006-observe-repository-owned-workflows.md) for the accepted boundary and superseded design.

## Implemented development evidence and remaining gaps

Owner admission, real middleware callbacks, deadlines, concurrent refresh, source-state isolation and CSRF have deterministic coverage. The retired development Keycloak host harness no longer exists; real-provider behaviour is verified against the shared provider outside this repository. Full host CI also checks account UI accessibility using explicitly identified source fixtures. The [tests](../../../tests/Lhcc.Web.Tests/) are the evidence owner.

<!-- pdac:cite id="QR-EXECUTION-SECURITY" digest="sha256:1c04a801f62645e0b690430a97f87331fcc4659c2730e87e7688f41bec43e0eb" -->

Phone-width browser automation remains distinct from a physical device. Actual GitHub App user consent/repository permission and actual-phone reachability/login/link/logout are open delivery acceptance; neither synthetic source fixtures nor issuer discovery satisfy them.

<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

## Proposed delivery acceptance

| Journey boundary | Evidence required |
| --- | --- |
| Authentication and source authority | Deterministic middleware tests with signed synthetic issuer responses; denied owner, expired session, CSRF rejection; separately verified GitHub actor |
| Context | Real issue with paginated conversation, previous stage result, missing artifact and stale refresh shown honestly |
| Command | Eligible Refine and Propose, changed-state denial, repeated click, lost response, restart, competing source reservation and exact run mapping |
| Conversation | Ordinary comment on needs-info does not resume; explicit supported reply does; uncertain post creates at most one source comment |
| Independent execution | Close Lighthouse Control Center after source admission and recover the same result after reopening |
| Mobile and accessibility | Complete the real issue journey on a phone over LAN/VPN; keyboard/focus behavior and readable status without color-only meaning |
| Later capabilities | Inbox resolution uses source evidence; search includes non-attention issues; boards preserve scope; signal inputs reproduce a calculation; idea promotion reconciles a lost response |

Fixtures establish deterministic behavior but do not substitute for the real source/mobile acceptance. Run the repository's verify pipeline and preserve relevant screenshots, source identities, run attempts and outcome limitations in the delivery PR. Production recovery is checked independently from the local development demonstration.

## Issue-reader checkpoint

The source tests cover ordinary/unlabelled issues, a second conversation page, hard page bounds, source changes, PR-shaped issue rejection, unavailable conversation, permission loss and logout during collection. Artifact tests exercise path/type/size/member rejection and credential-free asset downloads. Shared-contract tests preserve a blocked proposal separately from its successful workflow and reject mismatched issue, attempt, revision, result identity or format version. Browser fixtures exercise 101 comments, inert hostile Markdown, keyboard, 390px layout, accessibility and stale/authority-loss behavior.

These deterministic fixtures establish implementation behavior, not actual GitHub user consent or a physical-phone journey. Source reservation coverage and final acceptance remain open under #50 and #49.

<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

## Proposed provider and portability acceptance

These checks realize the [approved Product Change](../../product/changes/completed/chg-lcc-evolution-001/change.md); none is claimed passed by this architecture document.

| Boundary | Independent evidence required |
| --- | --- |
| Identity/source/provider separation | Direct API probes with anonymous, admitted read-only, wrong-project and wrong-provider actors; no dependent mutation and no cross-scope cached data |
| Current-state and occupancy race | Change resource/grant after preview; revoke before provider mutation; busy or unknown work blocks disruption; provider-side fence proven independently |
| Durable effects | Double confirm, two tabs/processes, timeout after provider acceptance, LCC restart and restored audit retain one request or explicit uncertainty without resend |
| Actual provider outcome | Start one allowlisted inactive service and independently read its exact unit/provider state; pending and failed startup stay distinct; no job or mission result inferred |
| Portable configuration | Fresh installation with different owner, origin, paths and provider ID; no original host prerequisite; repository delivery continues while LCC is stopped |
| Capability extensibility | Local actual provider plus Kubernetes/VMSS doubles with asynchronous scaling, unavailable telemetry and unsupported drain; no change in mission/lifecycle semantics |
| Metrics and telemetry | Duplicate events, partial token fields, cursor loss, expired artifact, malformed producer, missing incident/deployment/cost data and incomparable windows retain explicit coverage |
| Fleet scale | Pagination/rate-limit/failure-isolation checks at a declared repository/sample count and collection budget before any scale claim |

The first real source journey and per-gate evidence are in the [vertical slice](../../delivery/plans/116-lcc-first-vertical-slice.md). Existing recorded physical-phone waivers remain valid; responsive browser evidence cannot be described as a device rehearsal.
