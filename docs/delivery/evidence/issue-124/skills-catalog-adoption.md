# Lighthouse skill catalog adoption — issue #124

## Decision and blocker

This is an inventory and adoption plan, not an installed catalog. On 2026-12-09 the required Lighthouse CLI `0.15.0` and SDLC `0.32.0` both returned npm 404. Lighthouse PR [#800](https://github.com/juangcarmona/lighthouse/pull/800) remains open in draft at `d35e7fdc05191bc3df6394853751ca554eab4278`.

The newest published pair is CLI `0.14.1` and SDLC `0.31.0`. Both tarballs report `gitHead` `98296632d642fe7587b7d9f61abc1f8090d8ff07`, license `Apache-2.0`, and precede the catalog implementation. Their registry integrity values are:

| Package | Version | npm integrity | `gitHead` | Catalog migration |
| --- | --- | --- | --- | --- |
| `@juangcarmona/lighthouse` | `0.14.1` | `sha512-6CEHC6cBYAKqDGJOgj6OjikcwerjuwRBg0UkHsdlA+SU8hI1R4sVDwmllKotO873A1716hTX/s0hzt8x4l1I1Q==` | `98296632d642fe7587b7d9f61abc1f8090d8ff07` | absent |
| `@juangcarmona/lighthouse-sdlc` | `0.31.0` | `sha512-VFSyi7px1wVanRqUO8+2xAwWzKsn5rSdgVaGwyV92vCKvSOA8+zu0hfbFYotHVJ5UXvlxw617kc1tfASuspqhA==` | `98296632d642fe7587b7d9f61abc1f8090d8ff07` | absent |

The official npm tarballs were inspected with `npm pack`; neither was installed. Their package licenses are Apache-2.0. Their source commit predates PR #800, so these versions cannot provide its migration even though they are newer than the adopter baseline. No alternate compatible pair is currently published. The 0.15.0 / 0.32.0 pair is the intended target only after npm publication is verified. Do not select `latest` or use a temporary tarball.

The candidate source snapshot named by the implementation proposal is `juangcarmona/skills@9e712556cf157527961038f8962f81e909df1c44`: 18 named methods, with `design-architecture` clarified to `0.1.3`. The reviewed bundle describes 70 upstream resources, 18 license files, 33 Markdown references and one optional checker. The current published source review at `ce55a1b51f047705e2c2c50b0bc8ca7a534be741` is not that target revision. Since no package release contains the snapshot, there is no chosen release bundle against which to claim per-file license and hash agreement. After publication, compare every packaged resource and license byte-for-byte with this exact source revision and record all SHA-256 values before applying.

## Main baseline inventory

Verified from `main` `2c0c1e89023de42bdf6576848f2dcbcce4498791` in isolated branch `chore/124-skills-catalog-adoption`:

| Surface | Current state | Adoption constraint |
| --- | --- | --- |
| Root packages | CLI `0.13.25` and SDLC `0.29.0` are exact dev dependencies; UI `0.2.1` is an exact runtime dependency. Lockfile is npm lockfile v3. | Preserve dependency classes. Change UI only if the published baseline requires it. |
| Lighthouse manifest | `lighthouse.json` selects baseline `0.1.0`, product ID `sofa`, profiles `dotnet-backend` and `visual-theme`, ProductShape `0.26.1`, ArcShape `0.4.0`, SDLC `0.29.0`, UI `0.2.1`. It records the current managed paths and repository conventions. | Keep profile, product and architecture authorities and stable IDs. |
| Control plane | `.lighthouse/sdlc.json` selects supervised, plan-only, unattended, hotfix and stacked routes; `triaged`, `ready`, `planned`, `done` gates; agent-host state and memory providers. `.lighthouse/models.json`, `environment.json`, `unattended.json`, `implement.json` and housekeeping configuration hold provider/model, environment, pause, scope and budget policy. | No route, gate, provider, pause, permission or consumption changes. |
| Upgrade ownership | `.lighthouse/upgrade.json` tracks the CLI baseline and hashes for `harness`/`sdlc` managed resources. It has no new-catalog scope yet. The local baseline dry run recognizes ownership and reports no file changes. | Retain the ownership record. Reconcile only through a valid owning CLI plan; do not delete the file to force adoption. |
| Commands | `.lighthouse/commands.json` exports `/lighthouse:*` commands and `/lh:*` aliases from CLI `0.13.25` / SDLC `0.29.0`, including init, control-plane, triage, refine, propose, implement, browser E2E and result. | Commands remain lifecycle wrappers; `review-pr` handles a candidate while `/lighthouse:review` retains integrated-delivery closure. |
| SDLC methods | Package contains 12 SDLC-owned compositions: `audience-guidance`, `browser-e2e`, `concise-results`, `implement`, `independent-review`, `integrate`, `product-change`, `propose`, `refine`, `review`, `triage`, `visual-evidence`. | Recompose selectively; retain lifecycle inputs, outputs, gates, authority and schemas. |
| Profiles and authorities | Installed profile skills include .NET, Lighthouse init/UI and ArcShape; ProductShape-managed product operations and ArcShape-managed architecture operations remain separate authorities under their installers. | Preserve `dotnet-backend`, `visual-theme`, ProductShape and ArcShape generated ownership. |
| Custom instructions | Root `AGENTS.md` is independently authored and not rewritten by upgrade. Its product root is `docs/product/`; architecture lives in ArcShape's canonical `docs/architecture/` layout. | Review AGENTS separately; preserve these canonical locations and custom lifecycle rules. |
| External skill lock | `skills-lock.json` records one `architecture-docs` entry from `juangcarmona/agent-toolkit`. The owner prohibits loading or following that repository or renamed copies. Its skill content was not opened or used for this inventory. | Resolve the stale lock entry through an authorized owning installer after validating ownership; do not restore or copy its content. Do not delete unowned files based only on a path or stale lock. |
| Audience guidance | `audience-guidance/sources.json` and its bundled policy select Plain English, Humanizer, Writing for Agents and Taste, with offline fallback text. Existing instructions also mention Ponytail. | Replace references to `write-for-llms`, `write-like-human`, `write-maintainable-code` and `design-interfaces`; preserve offline behavior, activation boundaries and final evidence comparison. |
| Workflows and harness | Seven stage source workflows (triage, refine, propose, implement, integrate, review, apply-review) contain 21 references to immutable harness source `157c078635ceb17e36a4ff792c072cf02222f7f6`; the router has five and unattended has one, for 27 references across nine source files. `lighthouse-worker-maintenance.yml` installs SDLC `0.29.0` in six jobs. | Move pins only through the owning compiler/installer to a published immutable revision. Preserve opt-ins, pauses, permissions and resource limits; never edit generated `.lock.yml` files by hand. |
| Verification | `npm run verify` covers docs, Node, security, ProductShape, OpenSpec, citations, ArcShape, .NET and browser tests. `verify:dotnet` calls `verify-runtime.mjs --profile`; without host-supplied DB it starts and removes an ephemeral local PostgreSQL 17 container, performs locked restore/build/profile checks and .NET tests. | This inspection did not start containers, shared services, workers or providers. |

The 18 candidate method names are `write-for-llms`, `write-like-human`, `write-maintainable-code`, `prepare-repo-for-ai`, `analyze-problem`, `design-software`, `design-architecture`, `design-interfaces`, `create-pr`, `review-pr`, `review-code-security`, `propose-code-security-guardrails`, `plan-quality`, `verify-change`, `refine-backlog`, `assess-readiness`, `manage-product` and `improve-process`.

## Adoption sequence after publication

1. Confirm PR #800 (or its documented successor) is merged and the exact CLI/SDLC versions are published. Record npm metadata, tarball integrity and `gitHead`; reject versions whose source does not contain the migration and catalog.
2. Verify the tarballs' 18 methods, every reference and license, source revision `9e712556cf157527961038f8962f81e909df1c44`, and every SHA-256 against the owner repository. Install exact published versions with npm while preserving dependency classes.
3. Run `npx --no-install lighthouse upgrade --scope all --dry-run`. Resolve each managed-file conflict without dropping custom content or `.lighthouse/upgrade.json`; stop on unowned or modified resources. Keep root `AGENTS.md` as a separate review surface.
4. Apply only a reviewed valid plan. Run `npx --no-install lighthouse verify`, then repeat the exact dry run and require no planned migration changes. Validate `.lighthouse/skills.json`, all 18 complete resource trees and both `lighthouse-audience-guidance` and `lighthouse-repository-preparation` compositions. Retire a legacy file only when recorded ownership and its current hash match.
5. Update audience guidance and applicable instructions for the four named replacements. Preserve repository lifecycle, `/review`, candidate `review-pr`, product and ArcShape authority, profile behavior, providers and offline fallback. Do not let generic repository preparation rewrite ProductShape or ArcShape managed documents.
6. Once a published immutable harness revision exists, update source pins and the six maintenance package pins through the workflow generator/compiler. Review generated diff for unchanged opt-ins, pauses, permissions, scopes and resource budgets. No automatic workflow activation is part of the upgrade.
7. Run the required repository checks and any visual review required by changed surfaces. Report package adoption separately from CI, merge, runtime qualification, worker harness selection and connected-user acceptance.

## Checks and present limits

- Identity preflight from the new checkout passed for `juangcarmona/lighthouse-control-center`, numeric ID `1425429121`; the linked open implementation issue is #124, **“Update Lighthouse dependencies and verify Control Center dogfooding.”**
- Registry queries returned 404 for CLI `0.15.0` and SDLC `0.32.0`. Published tarballs `0.14.1` / `0.31.0` were inspected and rejected as the target because both point to pre-feature `gitHead` `98296632d642fe7587b7d9f61abc1f8090d8ff07`.
- `npx --no-install lighthouse upgrade --scope all --dry-run` on current CLI `0.13.25` completed without changes. This is only a baseline ownership check; it does not prove target migration idempotence.
- `npm run verify` passed: Markdown lint (541 files), 161 Node tests, secret scan, ProductShape, OpenSpec (27 items), citations, ArcShape, .NET (38 Runtime + 382 Web) and browser (204). Product validation emitted four pre-existing warnings; citation verification reported 96 stale citations and zero tampered or unresolved citations. The full command started and removed its documented ephemeral PostgreSQL test container; it did not restart shared services or invoke a model/provider.
- `npx --no-install lighthouse verify --format json` passed 9 of 11 checks; `foundation.github-profile` and `foundation.evidence` are unconfigured. They were not changed by this documentation-only candidate.
- `npm ci` reported 11 registry audit advisories (5 low, 2 moderate, 2 high, 2 critical); no dependency audit fix was applied.
- The first test run used the inherited group-writable temporary parent and failed three security-sensitive temporary-directory cases. Re-running with private `TMPDIR=/home/juan/.cache/lcc-skills-catalog-tmp` passed all 161 Node tests; the same private temporary directory was used for full verification.
- Target migration, target verification, resource/license/hash comparison against a release, migration idempotence, workflow pin update and worker adoption remain blocked until a compatible published release exists.
- No packages were upgraded, no migration applied, no workflow or timer activated, no provider invoked, and no deployment or release performed.
