# Lighthouse skill catalog adoption — issue #124

Historical December 10 receipt. The [December 11 published upgrade](published-upgrade-20261211.md) supersedes this package selection and resolves the remaining workflow pins. The original limitations and failed checks below retain their observation scope.

## Result

This draft adopts the published Lighthouse skill catalog into the Control Center checkout on branch `chore/124-skills-catalog-adoption`, based on Control Center `main` `2c0c1e89023de42bdf6576848f2dcbcce4498791`. The migration is installed and idempotent. One workflow-pin update remains blocked because the SDLC workflow installer would change repository-owned controls; the exact conflict is recorded below. This is source and local verification evidence only.

Lighthouse PR [#800](https://github.com/juangcarmona/lighthouse/pull/800) merged as `78dddc9f4f0f99f4b1b75580fc3349ab4b119a7a`. The requested `0.15.0` / `0.32.0` versions still return npm 404. The compatible published pair is CLI `0.15.1` and SDLC `0.33.0`: both tarballs contain the migration, share `gitHead` `3521281334a4041270d7db3986373a2c3402fe24`, and that immutable commit is Lighthouse `main` and four commits ahead of the merge commit. No mutable `latest` tag was used.

| Package | Exact version | npm tarball integrity | `gitHead` | License |
| --- | --- | --- | --- | --- |
| `@juangcarmona/lighthouse` | `0.15.1` | `sha512-qS6/d+IK4eH1n2F2FNtPLwB2Vv4cQcSm9zQNdFvGdyq8tMAA8YN3RI3UhRgxc5t7Dij7aNUVo21S8OVoXMEBuw==` | `3521281334a4041270d7db3986373a2c3402fe24` | Apache-2.0 |
| `@juangcarmona/lighthouse-sdlc` | `0.33.0` | `sha512-6PEI6xPO6yULANk8YMs5F4NtGfrjILVD+A/opXPTU9Hq24AUThEtwJYSZ6IEK3IT79vtCNf3QeJWXrnFPngfTg==` | `3521281334a4041270d7db3986373a2c3402fe24` | Apache-2.0 |
| `@juangcarmona/lighthouse-ui` | `0.2.2` | `sha512-vu+3epMbouhxsCnAfC4mlvL9WqSeNiWYJ7bVNDJGliZqQjP9kBfzqi4M04J7PrldXAHAJiTNB733E0VfILmgLQ==` | `e13d3f5434ae63a99724a9c54e4e63e1e3e68d09` | Apache-2.0 |

The registry SRI values for all three tarballs were recomputed and matched. UI `0.2.2` is the exact dependency declared by CLI `0.15.1`; the selected UI pin was advanced with the runtime dependency and regenerated projection.

## Catalog and migration

The SDLC tarball's `skill-catalog.json` identifies `https://github.com/juangcarmona/skills`, repository ID `1480468681`, revision `9e712556cf157527961038f8962f81e909df1c44`. The package contains all 18 MIT-licensed methods, 70 source files, 18 license files, 33 Markdown references and one optional checker. I recomputed SHA-256 for all 70 files and checked all 18 entrypoint hashes against the release metadata; there were no mismatches. The installed `.agents/skills/` resources and `.lighthouse/skills.json` match the same release metadata and hashes.

The catalog includes `write-for-llms`, `write-like-human`, `write-maintainable-code`, `prepare-repo-for-ai`, `analyze-problem`, `design-software`, `design-architecture`, `design-interfaces`, `create-pr`, `review-pr`, `review-code-security`, `propose-code-security-guardrails`, `plan-quality`, `verify-change`, `refine-backlog`, `assess-readiness`, `manage-product` and `improve-process`. The generated `lighthouse-audience-guidance` and `lighthouse-repository-preparation` compositions are installed. Lighthouse commands remain lifecycle wrappers: `review-pr` handles a candidate PR, while the existing integrated-delivery `/review` composition remains in place.

The first `npx --no-install lighthouse upgrade --scope all --dry-run` found only adoptable updates and additions. It retained customized .NET profile files and the existing ownership record; no unmanaged or global skills were removed. The apply, `lighthouse verify`, and final dry run all completed. The final plan reports every catalog resource unchanged and package `0.15.1 -> 0.15.1`, demonstrating idempotence. Existing old skill directories without valid owner-and-hash evidence were left untouched.

The selected profiles remain `dotnet-backend` and `visual-theme`; product identity remains historical `lhcc`, ProductShape remains `0.26.1`, and ArcShape remains `0.4.0`. Product and architecture sources remain canonical under `docs/product/` and `docs/architecture/`. The command, route, gate, provider and issue-control selections were retained. Lighthouse records labels capability version `5` as `pending-adoption` after previously adopted version `4`; no GitHub label changes were planned or applied. Root `AGENTS.md` was reviewed and updated separately: its repository-specific rules remain, the retired `agent-toolkit` prohibition is explicit, current catalog methods are referenced, and its architecture pointers use the installed ArcShape guidance and packaged `design-architecture` method. No prohibited toolkit content was loaded, restored or copied.

`skills-lock.json` remains unchanged. The Lighthouse adopter upgrade does not own that external lock, and this migration did not establish valid file ownership and hashes for retiring its old entries. No global, personal or unowned skill was removed or rewritten.

## Workflow pins and configuration

The seven Lighthouse stage Markdown sources contained 21 references to old harness commit `157c078635ceb17e36a4ff792c072cf02222f7f6`. They now pin immutable Lighthouse commit `3521281334a4041270d7db3986373a2c3402fe24`; `gh aw v0.93.2` compiled the seven owner sources successfully and regenerated their `.lock.yml` files. No generated lock was edited by hand. The maintenance workflow now installs the exact SDLC `0.33.0` package in its six existing jobs and exposes the new run-budget inputs. The existing workflow permissions, daily and half-hour schedules, automation gates, runner classes and model/provider configuration were not changed. The package-owned maintenance projection changes five artifact-retention values from 14 to 90 days; this is included in the diff for review.

The router (five old-pin references) and unattended workflow (one old-pin reference) still point to `157c078635ceb17e36a4ff792c072cf02222f7f6`. I previewed the selected SDLC `install-workflows` generator against an isolated copy before applying it. Replacing these files would remove the router's `lighthouse-issue-control:v1` marker, change its five-minute schedule to 30 minutes, and extend unattended artifact retention from 14 to 90 days. The installer has no reviewed overlay for those repository-specific settings. I therefore did not overwrite either workflow or hand-edit generated YAML. Updating these six remaining references needs a reviewed installer path that preserves the current controls.

The update did not change `.lighthouse/environment.json`, `models.json`, `implement.json`, `issue-control.json`, `unattended.json`, or `github.json`. The existing human pause, credentials, permissions, model choices, runner assignments and configured consumption limits remain under their existing owners. No workflow was dispatched or activated. The new label capability still needs a reviewed `lighthouse capabilities plan/apply` before that external adoption is claimed; this draft did not write labels.

## Validation and remaining work

- `npm install --save-dev --save-exact @juangcarmona/lighthouse@0.15.1 @juangcarmona/lighthouse-sdlc@0.33.0` and `npm install --save-exact @juangcarmona/lighthouse-ui@0.2.2` passed; dependency classes remain unchanged. npm reports the existing 11 audit findings (5 low, 2 moderate, 2 high, 2 critical).
- Catalog tarball integrity, all 70 catalog hashes, all 18 entrypoint hashes and all 18 MIT licenses passed.
- Lighthouse upgrade apply, `npx --no-install lighthouse verify`, and the final all-scope dry run passed; the dry run has no remaining migration changes.
- `gh aw compile` passed for all seven updated stage workflows. The installer replacement preview was inspected but not applied to the router or unattended workflow due the conflicts above.
- `npm run verify` passed Markdown lint, all 161 Node tests, security scan, ProductShape validation/integrity/doctor, strict OpenSpec (27 specs), citations (386 total; 290 current, 96 stale, 0 tampered or unresolved) and ArcShape (12 sections). `dotnet build LighthouseControlCenter.slnx -c Release --no-restore` passed with zero warnings/errors. `npm run verify:dotnet` still aborts at `dotnet test` with `Fatal error. Internal CLR error. (0x80131506)` after the clean build; a direct test without a database is not a valid substitute. The browser lane was run separately and passed all 204 tests.
- `npx --no-install lighthouse verify --format json`: all 7 applicable required checks passed; the eighth required semantic-token check is not applicable because the opt-in is off. Recommended capability-adoption, GitHub-profile and evidence checks remain unconfigured.

The PR remains draft. After resolving the two workflow pins through a generator that preserves the router marker, five-minute timer and 14-day retention, rerun full verification. GitHub CI, merge, npm publication, workflow activation, runner adoption, deployment and real connected-user acceptance are separate evidence and have not been established by this draft.
