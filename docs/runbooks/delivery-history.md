# Retained delivery history

Health → project → Delivery → **Read delivery history** opens a private monthly projection. Select a month, inspect daily issue activity and open a journey for elapsed state intervals and exact GitHub sources. Daily bars describe issues and their retained timeline events, PR creation/merge observations and native attempt observations. They do not enumerate commits or all repository work. Person-opened and automation-opened describe origin. Lighthouse labels describe requests or reservations, not proof of implementation. Native agent steps and issue/PR lead times use the installed SDK 0.29.0 definitions, with source references, observed samples and censoring. Accepted delivery, deployment and active human effort need their own producers.

## Compare projects and periods

Health → **Delivery comparison** reads two selected months across the first twenty configured projects. The default compares the previous and current UTC calendar month. Known denied or unavailable project grants are explained without reading their snapshots. A repository denial bound to the current source account removes both periods for that project and preserves the other authorized projects; the catalog's Issues and Actions capabilities alone do not establish Pull requests access. A disconnected account, identity mismatch or denial without verified scope clears the entire comparison. Refresh, a period change or a failed reread removes superseded comparison data; a late response from an earlier account cannot restore it. The comparison uses the same permission-gated monthly endpoint, with at most forty sequential reads, and never saves private report contents in browser storage.

Each project shows daily observed activity, issues created, closure events, unique observed PR merges, SDK issue-to-PR and issue-to-merge means, and elapsed human/agent reservation, review, PR-wait and unattributed totals. A repeat close counts as another closure event. Means retain their own measured/eligible/censored populations. State totals add elapsed issue-hours, so overlapping issues can exceed calendar time; they are not active effort or implementation attribution. PR/run inventories may be incomplete independently of issue journey coverage. Open **Sources, scope and calculation** for exact windows, collection age, definitions and gaps. Select a month or day, then **Read delivery history** in the project to open the corresponding source journeys.

Shaded days have observed events; outlined days have none in the collected scope; striped days have incomplete or missing data. Future days outside a collected window are omitted. Missing days never become zero. Ongoing months, unequal exposure, changed SDK/definitions/workflow selection and incomplete samples remain visible comparison limitations. Side-by-side totals do not establish a percentage improvement or accepted-delivery trend. In particular, November's closed month and December's month-to-date cover different exposure. Stale snapshots retain their original collection time.

## Collect and retain

Run the collector as the operator who owns the reporting directory, using an explicitly authenticated, read-only `gh` account. This is independent operator collection; the web app never reads that credential. Choose repositories individually. Collection makes only GET requests and does not change repository labels, dispatch workflows or execute a model.

```sh
npm run report:delivery -- --repo juangcarmona/lighthouse-control-center --directory /absolute/private/reporting --months 3
```

The directory must be owned by the process user, mode 0700, without symlink components; snapshots are 0600. The collector retains frozen SDK inputs and immutable collection archives, then atomically replaces the latest projection for each repository ID and calendar month. Configure the web host's `SoFa:Reporting:Directory` to the same private directory. The host verifies current connected-user Issues, Pull requests and Actions authority and exact repository identity before returning a projection. Frozen input stays private for offline reproduction. No configured directory, unreadable files, invalid bindings or denied source permission produce a usable report.

Every period ends at collection time or the end of its calendar month. Journeys use UTC event timestamps from GitHub, clip intervals to that window and exclude closed stretches. Incomplete timelines are unattributed intervals and never counted as known reservation time. Days with incomplete inventory have unknown creation/closure totals; event counts remain observed subtotals. A complete empty inventory alone can establish zero. A reservation is elapsed wall time, not CPU time or active engineering effort. The SDK's authenticated source collector retains its own inventory gaps independently of the timeline projection.

Bounds are 200 selected issues, ten pages per inventory, 50 selected workflow runs, three attempts per run, 1,000 cached JSON API reads per month, 8 MiB per JSON response and 4 MiB per snapshot. SDK artifact downloads have separate 2 MiB archive bounds and at most three transient download attempts; they are not included in the JSON request counter. The current and previous month are refreshed daily; older monthly files and immutable collections remain available. Historical backfill supports one to twelve months. Artifacts already expired before the first collection cannot be reconstructed. Operator retention and disk capacity remain deployment responsibilities; no shared state is deleted automatically.

## Daily scheduling on Linux

The supplied user timer runs at approximately 03:15 UTC and catches up after downtime. It is reporting infrastructure, independently operated from repository delivery and the web process. One installation measures one explicitly configured repository; use separately named service/timer instances for further repositories.

Create `~/.lighthouse-control-center-private/reporting.env` with mode 0600 under an operator-owned 0700 directory whose parents are not group/world writable. It contains paths and a repository name, never a token:

```text
LCC_COLLECTOR=/absolute/path/to/published/workspace-tools/reporting/collect.mjs
LCC_REPOSITORY=juangcarmona/lighthouse-control-center
LCC_REPORT_DIRECTORY=/absolute/private/reporting
```

Install and inspect the supplied units after selecting the reviewed source and collector identity:

```sh
mkdir -p ~/.config/systemd/user
cp scripts/reporting/lcc-delivery-history.service scripts/reporting/lcc-delivery-history.timer ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user start lcc-delivery-history.service
systemctl --user enable --now lcc-delivery-history.timer
systemctl --user list-timers lcc-delivery-history.timer
```

GitHub access must work non-interactively as that same OS user. No App secret or user token belongs in the units, source tree, snapshots or browser. The service uses the account's existing `gh` credential store. A scheduled or collected report does not establish connected-user application acceptance, release or deployment. Snapshot age and coverage remain visible when collection fails.

The LCC source adapter resolves GitHub cross-references through the exact referenced PR endpoint: GitHub assigns different numeric identities to a PR and its issue representation. It retains the original provider issue ID, verified PR identity and new canonical relation hash before calling the unchanged SDK derivation. An artifact-declared issue/run association is labelled as such. When result artifacts are unavailable, an exact adopted run title can declare the issue and request after repository, run, attempt and head verification; the UI explicitly marks the result payload and delivery acceptance unverified. A run-level assessment is not a step-to-stage binding or delivery acceptance.

The published application bundles the reporting entrypoint and the same SDK under `workspace-tools/`; the service can use that immutable published path rather than a mutable worktree. `--workflows file.yml,other.lock.yml` explicitly selects up to eight workflow files (default: all repository workflows). Use the adopted Lighthouse worker files when measuring native execution, so frequent router/maintenance runs do not consume the selected-run bound first. This selection is retained and displayed; it does not change issue collection or authorize execution.

## Visual fleet comparison

After reading the two months in Health, select a project from the compact comparison or the Inspect project selector. Its two periods show source counts, SDK means, observed daily events and elapsed-state bars. Both activity plots use the same event scale; both state-bar sets use the same issue-hour scale. Fleet activity plots share a scale for the comparison month. Selecting a project reuses the loaded summaries and requests no additional source data.

The project comparison precedes the detail at every width. On narrow screens it starts collapsed behind Compare projects, with the project selector also available above it. Daily charts scroll within their container on coarse pointers. Selecting a day opens its exact existing month/day journey selection. All source, permission, coverage and interpretation limits in this runbook still apply.
