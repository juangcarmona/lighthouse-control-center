# Published Lighthouse upgrade — December 11, 2026

The owner requested the latest published Lighthouse CLI, package and workflow
upgrade before continuing Control Center work. This updates the existing #124
candidate and PR278 on `chore/124-skills-catalog-adoption`, based on main
`2c0c1e89023de42bdf6576848f2dcbcce4498791`. The earlier
[catalog receipt](skills-catalog-adoption.md) remains historical evidence.

## Published artifacts and methods

| Package | Exact version | Published Git head |
| --- | --- | --- |
| `@juangcarmona/lighthouse` | 0.15.2 | `2154ba8f72ef8fbe9352c9d0a11353471829114c` |
| `@juangcarmona/lighthouse-sdlc` | 0.34.0 | `2154ba8f72ef8fbe9352c9d0a11353471829114c` |
| `@juangcarmona/lighthouse-ui` | 0.2.2 | `e13d3f5434ae63a99724a9c54e4e63e1e3e68d09` |

The [source and control record](published-upgrade-20261211.json) contains the
registry URLs, recomputed SHA-512 integrity and reviewed workflow customizations.
CLI and SDLC select the same published source commit. UI0.2.2 is their exact
declared dependency; its older source identity is retained separately.
All 462 packaged files also match the Git blobs at their individual published
source heads: 101 CLI, 352 SDLC and nine UI files, with no missing or differing file.

All 70 catalog resources match the package hashes, and all 18 upstream methods
retain MIT licenses. Their source is canonical `juangcarmona/skills`, numeric
repository ID1480468681, revision `9e712556cf157527961038f8962f81e909df1c44`.
The projected catalog and installer ownership remain in `.lighthouse/skills.json`
and `.lighthouse/upgrade.json`. No prohibited toolkit resource was loaded,
installed or restored. Legacy files and opaque links grant no instruction
authority. Guidance now points to the permitted packaged methods and ArcShape.

## Workflow generation and retained controls

The official all-scope upgrade refreshed owned foundation, command and maintenance
projections. The official workflow installer then selected the existing workers:

```sh
npx --no-install lighthouse upgrade --scope all --dry-run
npx --no-install lighthouse upgrade --scope all --apply
node node_modules/@juangcarmona/lighthouse-sdlc/src/install-workflows.mjs . \
  2154ba8f72ef8fbe9352c9d0a11353471829114c \
  --with-completion --with-unattended --with-issue-control \
  --replace-reviewed --apply
```

Generation was reviewed first in an isolated temporary repository. The
`--with-issue-control` selection preserves the adopted marker, client-control
path and receipt contract. The installer still has no source-customization
overlay option. After generation, the repository-owned source settings were
reapplied: five-minute router schedule and 24 existing artifact-retention values.
The JSON record identifies each job/section and artifact; new visual artifacts
retain their upstream defaults. No workflow logic was locally forked.

The final router is projected through SDLC's `createIssueControlManifest`.
Its six stages, auto-implementation/completion settings, Product Change exclusion
and unattended background selection match the previous contract; only the
router digest changes. `gh aw compile` with version0.93.2 regenerates the seven
stage locks after source settings are restored. No generated lock is hand-edited.
Router, unattended, all stage sources and owner-only App preflight now select the
same immutable source revision. Maintenance installs published SDLC0.34.0.

The new source includes budget inputs, implementation-correction feedback and
separate retained visual evidence. Existing execution/model choices,
implementation/unattended grants, concurrency, protected decisions and retry
budgets remain unchanged. The App-preflight test still asserts owner triggering,
default branch, trusted immutable source and confirmed token revocation; its
expected revision advances with the authorized workflow pin.

Labels capability5 was planned and applied through the owning CLI against
`juangcarmona/lighthouse-control-center`, numeric ID1425429121. The sole provider
effect created `lighthouse:budget-exceeded`; existing labels, custom descriptions
and assignments were preserved. The local receipt records this create operation,
despite the CLI text summary's generic `Remote writes: none` line. The label was
read back from GitHub. No issue was labeled or budget reset.

## Verification and operational boundaries

The host provides SDK10.0.116, Microsoft.NETCore.App10.0.16 and
Microsoft.AspNetCore.App10.0.16. The existing candidate includes the exact
Microsoft.Bcl.Cryptography10.0.16 correction and owner-regenerated lockfiles.
The direct ArcShape0.1.6 command and CLI-bundled ArcShape0.4.0 retain their
separate documented roles; ProductShape and accepted architecture/product files
were not initialized or migrated.

The live GitHub-profile verification passed with the existing explicit workflow
permission and immutable-release exceptions. The npm audit is identical to the
pre-upgrade candidate: 11 findings, comprising five low, two moderate, two high
and two critical. No audit suppression or forced dependency repair was used.

Foundation verification, final idempotence, repository verification and exact-head
CI results must be reported for this revision separately from older receipts.
An initial Node run failed only the App-preflight test's old immutable-hash
expectation. Updating that expected pin preserves its existing security checks.

This is a local installed candidate and a workflow-source upgrade. It does not
establish default-branch integration, new runner-image activation, provider/model
availability, connected-user requalification or application deployment. Existing
automation variables and uncertain request #256 are preserved. No worker was
dispatched and no unconfirmed source request was replayed.

The current source observation found runner22, `bastion-sofa-gh-aw`, offline; it
is the registration carrying `lighthouse-workflow`. Runner21 is online with a
different label set. No source runs were queued. `LIGHTHOUSE_AUTOMATION_ENABLED`
and `LIGHTHOUSE_MAINTENANCE_ENABLED` remain `false`; recovery remains `true`
without activating those entrypoints. Unattended readiness requires separate
runner/environment preflight and activation; no running worker is inferred from
the installed sources or passing local tests.
