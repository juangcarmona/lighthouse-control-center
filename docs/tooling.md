# Tooling and adoption

## Lighthouse

The exact installed CLI version is pinned in `package.json` and `package-lock.json`; `lighthouse.json` selects the SDLC package. Preview updates with `npx lighthouse upgrade --scope all`, then apply reviewed changes and run `npx lighthouse verify --format json`. `.lighthouse/upgrade.json` tracks managed-file ownership. The current adoption uses CLI 0.13.25 and SDLC 0.29.0. The 2026-11-18 upgrade used the owning CLI dry-run and apply commands; exact pins and the lockfile were refreshed together.

The Lighthouse `dotnet-backend` profile supplies the implemented workspace and its analyzer/CQRS checks. `npm run verify:dotnet` performs locked restore, Release build, profile checks, real analyzer rejection and the applicable .NET tests; host CI also verifies the isolated development identity provider.

Workflow installation is separate and opt-in. Foundation upgrades preserve existing workflows; Lighthouse Control Center remains an observer of independently executed repository workflows. The labels and recommended GitHub profile capabilities are already adopted. The selected `visual-theme` supplies engineering guidance; the product-owned surface and design contracts remain authoritative.

The installed source-mode workers select the immutable 0.24 release commit `157c078635ceb17e36a4ff792c072cf02222f7f6`; maintenance loads the published SDLC 0.29.0 package. Daily inspection selects repository coverage through `LIGHTHOUSE_HOUSEKEEPING_REPOSITORY=true`, while automatic recovery keeps its existing selected-issue scope. The [report index](https://github.com/juangcarmona/lighthouse-control-center/issues/236) retains explicit owner decisions for terminal historical observations; unknown outcomes and open delivery work remain separate. Its official issue-control projection is installed for the accepted #48 consumer; the application interface is delivered separately. The owner-only CI-App preflight remains pinned to qualified source `59ded863109b045e399931dbad61e6cfdb698107`. Historical #99 qualification retains its original CLI 0.12.55 / SDLC 0.21.6 and immutable source receipts. The labels capability is reconciled at version 4, preserving existing labels, descriptions and issue decisions. Completion, unattended and maintenance workflows are installed; unattended FF and merge are enabled only for the exact issue #99 grant, with supervised defaults retained for other issues. Product Change and epic workers are not selected. Project model declarations require distinct implementation and read-only review models, subject to the private operator capability inventory and live provider preflight. See the [workflow runbook](runbooks/repository-workflows.md), [activation procedure](runbooks/lighthouse-unattended.md) and [adoption evidence](delivery/evidence/issue-88/README.md).

## ProductShape

`@prodshape/cli@0.26.1` is pinned exactly in `package.json` and `package-lock.json`. Lighthouse records ProductShape `0.26.1` as the adopted authority in `lighthouse.json`; the ProductShape installation remains provider-owned. Refresh managed integrations with `npx prodshape integration update`; check them with `npm run product:integrity` and `npm run product:doctor`.

The PDaC v1alpha2 representation preserves all 87 model artifacts, their body text, identities and statuses. Seven rule-to-use-case selectors are represented through use-case governance; existing governance and journey/context selectors are preserved. Active Product Changes remain drafts, and stale historical citations remain visible. The accepted ProductShape model contains the Software Factory definition. Product intent changes go through Product Changes; do not edit the accepted model directly.

## ArcShape

`@arcshape/cli@0.1.6` is pinned exactly in the package manifest and lockfile. The Lighthouse CLI resolves its bundled ArcShape `0.4.0` validator and records that version through `lighthouse authorities --adopt-existing --apply`. Lighthouse Control Center retains its direct `0.1.6` dependency and existing `architecture:check` command; both validators pass against the same unchanged documentation. No ArcShape initializer or integration updater was run. ArcShape owns the twelve arc42 sections and its generated architecture skills and commands. Validate the structure with `npm run architecture:check` and update it through `npx arcshape`.

The twelve-section architecture structure contains the reviewed target and development-host boundary described in ADR-0001. It describes the target and current evidence; it does not prove that a runtime is installed. Continue to update the sections through ArcShape's ownership and do not replace unknown implementation facts with assumptions.

## Architecture guidance

Use the installed `arcshape-architecture` workflow and ArcShape CLI for the common arc42 views; ArcShape owns ADR authoring under `docs/architecture/09-architecture-decisions/`. The `architecture-docs` entry in `skills-lock.json` still identifies the prohibited `juangcarmona/agent-toolkit` source. Its recorded hash (`2aeee0c07f37f9fe29485fd07c96f3466cab7d5295ea413c0d9849d72d99fbc8`) does not match the opaque hash of the current folder (`bba80a86c5611e25ef450e0fe45d4e7bc07568171c1ddf5de289ef41ef17a999`), so the retained tree is not loaded or used and remains pending verified ownership and cleanup. Codex consumes the canonical `.agents/skills/` directory directly; the Claude project alias points to the canonical folder. Historical references to the former workflow remain historical evidence only.

## Runtime baseline

See the root README for the current Node.js, .NET and Docker verification requirements. The observer runs independently of the retained legacy runtime; ADR-0006 defines that boundary.

## Contribution conventions

Conventional Commit messages are checked locally by Husky and commitlint. The pre-push hook checks the issue-linked branch name. Pull request CI repeats both checks so bypassing a local hook does not skip validation. See `scripts/check-branch-name.mjs` for the branch format and allowed prefixes.

## Delivery specifications

OpenSpec 2.3.0 is pinned as a local development dependency. The existing adopter configuration, ProductShape integration metadata and product schemas remain managed by their owning tools; this dependency update does not run OpenSpec's project-file migration. `npm run spec:validate` and `npm run product:citations` are part of the full `verify` chain. They validate delivery artifacts and their product bindings; installing these tools grants no product approval or additional execution authority. See the [OpenSpec entrypoint](../openspec/README.md) for the initial empty specification inventory and planning commands.

## Secret scanning

`npm run lint:docs` uses `markdownlint-cli2@0.24.0` on repository-owned Markdown, excluding generated skills, ProductShape files and provider-owned OpenSpec schemas. `npm run security:check` installs Gitleaks 8.29.1 into a user cache, verifies the official release checksum, and scans all Git history, staged changes, and the working tree with full redaction. CI fetches full history for the scan. The narrow allowlist in `.gitleaks.toml` exempts only the ArcShape validator's literal `arc42-section` metadata comparison; generated caches and Git internals are excluded. The four line-specific `.gitleaksignore` entries bind public hash false positives to exact lines in the original issue 54 evidence commit; they do not ignore secrets or whole files. The scanner tests include an ignored synthetic secret and verify that its value is never printed. The scan requires network access to the official Gitleaks release for a first-time installation and supports Linux x64 and Windows x64. A release-CDN HTTP 502/503/504 can recover the exact same pinned asset through GitHub's official release API within the original download deadline. Release tag/name/ID/size and archive checksum/version remain checked; nontransient denials and changed bytes fail closed.

## Dependency audit

The 2026-10-19 audit reported 16 development-tool advisories (5 low, 5 moderate, 6 high). The 2026-12-13 baseline after #269 reported 9 (5 low, 2 moderate, 2 high); lock-only updates to `ws@8.23.2`, scoped DOMPurify `3.5.1`, and KaTeX `0.18.2` removed all root npm audit findings without changing the exact Lighthouse or ArcShape CLI pins. KaTeX `0.18.10` under Mermaid remains unchanged. The audited root dependency graph reports zero advisories. Four GitHub Dependabot alerts remain in the retained prohibited architecture-docs snapshot; its recorded ownership hash does not match, so that tree remains untouched pending a verified removal path. These are development-tool dependencies, not Lighthouse Control Center runtime dependencies.

## Engineering practice evidence

SDLC 0.29.0 includes the shared practice catalog, deterministic cumulative levels, source observation validation and historical summaries. Use `npx --no -- lighthouse-sdlc practices catalog` and the installed `node_modules/@juangcarmona/lighthouse-sdlc/practice-evidence.md` guide for exact native requests. The reporting utility reads source evidence and configured enforcement. Missing observations remain gaps; the package does not establish an engineering level merely by being installed. The [adoption receipt](delivery/evidence/upstream-594-practice-evidence.md) separates package installation, local fixtures and connected native execution.

## Runner usage and cost analysis

The [OpenCode and runner telemetry analysis](research/opencode-runner-telemetry.md) records the 2026-11-18 source inspection and the next bounded increment under #263, #57 and #54. Lighthouse already supplies a public metadata stream and OTLP log export. Installation does not establish current runner coverage, billing or visible Health charts.
