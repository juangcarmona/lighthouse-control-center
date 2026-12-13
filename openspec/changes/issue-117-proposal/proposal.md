---
pdac-scope: cited
---

# Proposal

## Why

Operators need to distinguish runtime providers and their capabilities without confusing runner registration, host capacity or administrative authority. Issue [#117](https://github.com/juangcarmona/lighthouse-control-center/issues/117) supplies a bounded discovery proposal that can reuse source readers already present in `main`; the real-source acceptance for #57 remains pending.

## What Changes

- Define versioned read-only provider capability discovery over existing inventory sources, with separate inventory, telemetry-discovery and operation-capability descriptors inside the current .NET application.
- Represent provider instances, pools, hosts, GitHub runners, agent runtimes and model providers with scoped identities; correlate jobs and executions only through established source IDs.
- Map the existing #57 local host and GitHub runner observations only after #57 source acceptance, without replacing their readers or changing their permissions, budgets or evidence semantics.
- Exercise Kubernetes and VMSS contract doubles for divergent capacity counts, bounded pagination, unknown measurements, unsupported capabilities and asynchronous outcome observations.
- Document the contract, source-preservation map and separate real-local versus contract-only evidence. No breaking consumer change is intended.

This consumes applied CHG-LCC-EVOLUTION-001, not a new Product Change. It delivers discovery only, not the complete provider-operation requirement.
<!-- pdac:cite id="FR-RUNTIME-PROVIDER-OPERATIONS" digest="sha256:59e7f1eb588e54c5d52773b7a30e5384e0d6b0eb8bb6ff5c1c625382a3a3ad05" -->
<!-- pdac:cite id="QR-PROVIDER-EXTENSIBILITY" digest="sha256:060c4af7c05abe49f1c348cc68e1e54715a8174acf42928f9ba5d43b477164bf" -->

## Capabilities

### New Capabilities

- `runtime-provider-discovery`: read-only provider capability discovery, scoped inventory identity, provenance, completeness and provider-specific state semantics.

### Modified Capabilities

None. Existing `factory-overview`, `github-user-connection` and `owner-access` requirements remain preservation constraints. No current OpenSpec baseline spec defines a generic runtime-provider discovery contract; existing host and runner readers are source observations, not that contract. Other current specs cover identity environments, visual identity and delivery verification. Active #121/#123 change directories contain metadata only, not competing provider behavior.

## Impact

Reuse the Workspace module and its source/session boundary; propose internal provider contracts and an observation adapter over the already-integrated host and GitHub runner readers, gated on #57 real-source acceptance. Add contract and adapter regression tests alongside the existing .NET web tests. Keep the current native browser presentation; adapt its existing inventory projection only if needed for compatibility. A registration or runner record does not establish provider health, host/runner correlation or free capacity. No new service, library dependency, database, credential, source mutation, telemetry producer or cloud deployment is selected.

### Product traceability

The affected context is infrastructure/runtime observation. Source-backed relationships and separate timestamps remain evidence, not proof of usable capacity.
<!-- pdac:cite id="BC-RUNTIME-OPERATIONS" digest="sha256:07a2f3d2b6f5a25d22deda174fe9c35169d65a8a02ddfb15ef8658c2fe1c9144" -->
<!-- pdac:cite id="FR-EVIDENCE-CORRELATION" digest="sha256:99c64fb08f86f57409dbdf736e0922e68b036071f8df6faefc24a7ea8ba91829" -->
<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
<!-- pdac:cite id="BR-CAPACITY-DEFAULTS" digest="sha256:24fdf64ce66a09fa35b21d0cbf75b7e38235f289cefdb30c1849981cc14f55fa" -->

Sign-in and configured registration grant no additional authority. Repository workflows keep delivery ownership.
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac:cite id="CON-FACTORY-RUNTIME" digest="sha256:31409f2106c4b0abc626f54b05e1715289edf1e29dc9e653c72d3318a379e704" -->

The supplied product impact reports connect this work to runtime maintenance, provider operations and deployment independence. Their administrative preview/confirmation/audit and production installation neighbors are deliberately deferred to #118/#120/#58; full telemetry and historical measurements remain #57 follow-ons. This proposal changes no accepted product artifact or mission/source-command semantics.

### Dependencies and authority

This is a proposal candidate, not accepted architecture or implementation. ADR-0010 remains Proposed and requires its own maintainer decision. Earlier references to PR #100 candidate `eb9d51a7bb7bd883b97b139d57c9553d8f51d8e4` and `main` at `d24953debaab37dfedf7745add1b47dae538a6d7` are historical proposal-time snapshots. PR #100 later merged as `877bb1fd6219becdbd07e342d0bbc6eeedec517b` (head `8c5cc49bd1ef9a5087caa0553d89a497833dd845`); at current base `f79343aaee6643eebc16835cb4780e484a46c046`, `GetHostInventoryHandler` and `GetRepositoryRunnersHandler` are already integrated. Issue #57 remains open and its real-source acceptance is still pending. Before adapter work, verify its acceptance and map the actual handlers, configured roots, authority/session checks, bounds, cursors, completeness and regression tests; preserve their behavior rather than rebuilding collectors. The exact current source mappings and unresolved acceptance are recorded in the accompanying receipt. If that baseline changes the contract or estimate materially, revise/re-refine instead of duplicating it here.

Issue #117 currently has `enhancement` and `propose` labels, with no `future` label. Labels do not release implementation: any separately recorded Lighthouse hold/release decision remains under its existing owner authority and is unchanged here. The five-point estimate remains conditional on reusing the accepted source readers. No scheduler, administrative command, shell fallback, privileged web process, Docker socket, new telemetry collection or production platform adapter belongs to this increment.

### Completion

The proposal is complete when its specification, design and unchecked tasks are ready for owner review and publisher validation. Later implementation acceptance requires AC1-AC7 evidence, independent contract/security review, actual configured-local inventory observations and passing candidate verification/CI; doubles establish contract coverage only.

### Recovery provenance

Native proposal run `42587007894` ran against historical `main` `d24953debaab37dfedf7745add1b47dae538a6d7` and failed in `Recheck authority and publish the validated result`; its artifact's `planned` value is not a successful publication. The refreshed proposal and its checks on this branch are separate operator work and do not relabel that native run as passed or published.
