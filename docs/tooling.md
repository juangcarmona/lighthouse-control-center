# Tooling and adoption

## Lighthouse

The exact installed CLI version is pinned in `package.json` and `package-lock.json`; `lighthouse.json` selects the SDLC package. Preview updates with `npx --no-install lighthouse upgrade --scope all --dry-run`, then apply reviewed changes and run `npx --no-install lighthouse verify --format json`. `.lighthouse/upgrade.json` tracks managed-file ownership. The current candidate selects CLI 0.15.2, SDLC 0.34.0 and UI 0.2.2 from verified published artifacts. The [December 11 upgrade evidence](delivery/evidence/issue-124/published-upgrade-20261211.md) distinguishes local installation from integration and worker activation.

The Lighthouse `dotnet-backend` profile supplies the implemented workspace and its analyzer/CQRS checks. `npm run verify:dotnet` performs locked restore, Release build, profile checks, real analyzer rejection and the applicable .NET tests; host CI also verifies the isolated development identity provider.

Workflow installation is separate and opt-in. Foundation upgrades preserve existing workflows; Lighthouse Control Center remains an observer of independently executed repository workflows. The labels and recommended GitHub profile capabilities are already adopted. The selected `visual-theme` supplies engineering guidance; the product-owned surface and design contracts remain authoritative.

The candidate router, seven source-mode workers, unattended workflow and owner-only CI-App preflight select immutable published-source commit `2154ba8f72ef8fbe9352c9d0a11353471829114c`; maintenance loads SDLC 0.34.0. The official installer selected the existing completion, unattended and issue-control capabilities. Reviewed source customizations retain the five-minute router schedule. Five maintenance evidence artifacts—completion wake, scan observations, dispatch request, recovery effects and maintenance observations—now retain 90 days rather than 14; the other artifact-retention settings remain unchanged. The refinement publisher job receives `contents: write` to publish its evidence; the workflow's top-level and prepare-job `contents: read` permissions remain unchanged. gh-aw 0.93.2 regenerates all seven locks. The issue-control manifest is regenerated from the final router through its owning contract. Daily inspection retains repository coverage and the restricted recovery scope. The [report index](https://github.com/juangcarmona/lighthouse-control-center/issues/236) preserves historical outcomes and the unresolved #256 request.

Labels capability version 5 adds only `lighthouse:budget-exceeded`; existing labels, descriptions and issue decisions are preserved. Historical #99 qualification retains its original package tuple and immutable source receipts. Existing implementation/unattended grants, model selections, verification budgets and protected decisions are unchanged. Product Change and epic workers remain unselected. Local installation does not activate the new worker revision or qualify a provider, runner or deployment. See the [workflow runbook](runbooks/repository-workflows.md), [delivery grants](runbooks/lighthouse-unattended.md) and [historical adoption evidence](delivery/evidence/issue-88/README.md).

## ProductShape

`@prodshape/cli@0.26.1` is pinned exactly in `package.json` and `package-lock.json`. Lighthouse records ProductShape `0.26.1` as the adopted authority in `lighthouse.json`; the ProductShape installation remains provider-owned. Refresh managed integrations with `npx prodshape integration update`; check them with `npm run product:integrity` and `npm run product:doctor`.

The PDaC v1alpha2 representation preserves all 87 model artifacts, their body text, identities and statuses. Seven rule-to-use-case selectors are represented through use-case governance; existing governance and journey/context selectors are preserved. Active Product Changes remain drafts, and stale historical citations remain visible. The accepted ProductShape model contains the Software Factory definition. Product intent changes go through Product Changes; do not edit the accepted model directly.

## ArcShape

`@arcshape/cli@0.1.6` is pinned exactly in the package manifest and lockfile. The Lighthouse CLI resolves its bundled ArcShape `0.4.0` validator and records that version through `lighthouse authorities --adopt-existing --apply`. Lighthouse Control Center retains its direct `0.1.6` dependency and existing `architecture:check` command; both validators pass against the same unchanged documentation. No ArcShape initializer or integration updater was run. ArcShape owns the twelve arc42 sections and its generated architecture skills and commands. Validate the structure with `npm run architecture:check` and update it through `npx arcshape`.

The twelve-section architecture structure contains the reviewed target and development-host boundary described in ADR-0001. It describes the target and current evidence; it does not prove that a runtime is installed. Continue to update the sections through ArcShape's ownership and do not replace unknown implementation facts with assumptions.

## Architecture guidance

Use the installed ArcShape package and canonical `docs/architecture/` layout for architecture evidence and ADRs. The packaged `design-architecture` method supplies decision guidance. The retired toolkit and its copied skills are prohibited instruction sources, including legacy entries in `skills-lock.json` or opaque host links. Preserve historical provenance without loading or restoring those resources. Update provider-owned ArcShape resources through its installer.

## Runtime baseline

See the root README for the current Node.js, .NET and Docker verification requirements. The observer runs independently of the retained legacy runtime; ADR-0006 defines that boundary.

## Contribution conventions

Conventional Commit messages are checked locally by Husky and commitlint. The pre-push hook checks the issue-linked branch name. Pull request CI repeats both checks so bypassing a local hook does not skip validation. See `scripts/check-branch-name.mjs` for the branch format and allowed prefixes.

## Delivery specifications

OpenSpec 2.3.0 is pinned as a local development dependency. The existing adopter configuration, ProductShape integration metadata and product schemas remain managed by their owning tools; this dependency update does not run OpenSpec's project-file migration. `npm run spec:validate` and `npm run product:citations` are part of the full `verify` chain. They validate delivery artifacts and their product bindings; installing these tools grants no product approval or additional execution authority. See the [OpenSpec entrypoint](../openspec/README.md) for the initial empty specification inventory and planning commands.

## Secret scanning

`npm run lint:docs` uses `markdownlint-cli2@0.24.0` on repository-owned Markdown, excluding generated skills, ProductShape files and provider-owned OpenSpec schemas. `npm run security:check` installs Gitleaks 8.29.1 into a user cache, verifies the official release checksum, and scans all Git history, staged changes, and the working tree with full redaction. CI fetches full history for the scan. The narrow allowlist in `.gitleaks.toml` exempts only the ArcShape validator's literal `arc42-section` metadata comparison; generated caches and Git internals are excluded. The four line-specific `.gitleaksignore` entries bind public hash false positives to exact lines in the original issue 54 evidence commit; they do not ignore secrets or whole files. The scanner tests include an ignored synthetic secret and verify that its value is never printed. The scan requires network access to the official Gitleaks release for a first-time installation and supports Linux x64 and Windows x64. A release-CDN HTTP 502/503/504 can recover the exact same pinned asset through GitHub's official release API within the original download deadline. Release tag/name/ID/size and archive checksum/version remain checked; nontransient denials and changed bytes fail closed.

## Dependency audit

The 2026-10-19 audit reported 16 development-tool advisories (5 low, 5 moderate, 6 high). The 2026-12-13 baseline after #269 reported 9 (5 low, 2 moderate, 2 high); lock-only updates to `ws@8.23.2`, scoped DOMPurify `3.5.1`, and KaTeX `0.18.2` removed all root npm audit findings without changing the exact Lighthouse or ArcShape CLI pins. KaTeX `0.18.10` under Mermaid remains unchanged. The audited root dependency graph reports zero advisories. The last live Dependabot observation showed four open alerts associated with the retired architecture-docs snapshot manifest. This candidate removes that manifest with its exact skill tree; GitHub rescanning remains pending after merge, so no alert resolution is claimed. These are development-tool dependencies, not Lighthouse Control Center runtime dependencies.

## Engineering practice evidence

SDLC 0.29.0 includes the shared practice catalog, deterministic cumulative levels, source observation validation and historical summaries. Use `npx --no -- lighthouse-sdlc practices catalog` and the installed `node_modules/@juangcarmona/lighthouse-sdlc/practice-evidence.md` guide for exact native requests. The reporting utility reads source evidence and configured enforcement. Missing observations remain gaps; the package does not establish an engineering level merely by being installed. The [adoption receipt](delivery/evidence/upstream-594-practice-evidence.md) separates package installation, local fixtures and connected native execution.

## Runner usage and cost analysis

The [OpenCode and runner telemetry analysis](research/opencode-runner-telemetry.md) records the 2026-11-18 source inspection and the next bounded increment under #263, #57 and #54. Lighthouse already supplies a public metadata stream and OTLP log export. Installation does not establish current runner coverage, billing or visible Health charts.
