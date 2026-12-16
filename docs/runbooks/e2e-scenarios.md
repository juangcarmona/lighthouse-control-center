# E2E scenario portal

Run the disposable browser scenarios locally with:

```sh
npm run test:e2e:portal
```

The Playwright HTML report is written to `test-reports/browser/`. The structured scenario portal is written to `test-results/product-behaviours/<run-id>/index.html`, with machine-readable `structured-behaviours.json` and ProductShape verification evidence beside it. The portal derives its scenario catalogue from `tests/product-behaviours/bindings.json` and the linked structured behaviours, so scenario identity, Given/When/Then clauses, test mappings and evidence limits stay connected to their owners.

The current binding ledger lists 16 draft ProductShape behaviour examples. Eight have fixture-lane mappings (20 declared title prefixes), seven have connected-source lane mappings (9 declared title prefixes), and seven have no executable mapping in either lane. These counts describe the traceability ledger only: the seven unmapped work-command examples remain draft-only and are not represented as implemented or tested behaviour. The catalogue does not claim to cover every browser test or all product behaviour. Each entry shows its Given, When and Then clauses, mapped Playwright test-title prefixes for the executed lane, links to its structured behaviour and requirement, and the latest result for that run. The report also includes an unbound-check summary and a complete title/outcome index for every Playwright case in the run, without assigning unbound checks to invented behaviours. A skipped case is **inconclusive**; a scenario with no mapped case in that lane is **not run**. Fixture results are integration evidence and do not establish connected-user source acceptance or accept the draft Product Change.

The `E2E scenario portal and development identity` workflow runs on demand through `workflow_dispatch` and nightly at 03:17 UTC. It runs the disposable browser scenarios and the existing isolated Keycloak provider suite, then retains Playwright reports, structured behaviour evidence and safe screenshots as a downloadable `lcc-e2e-evidence` workflow artifact. The artifact includes the generated portal at `test-results/product-behaviours/<run-id>/index.html`. The scheduled job has read-only repository permission and does not run connected-App source scenarios.

From a verified checkout, request the hosted run with:

```sh
node scripts/check-repository-target.mjs juangcarmona/lighthouse-control-center
gh workflow run identity-e2e.yml --repo juangcarmona/lighthouse-control-center --ref main
```

| Lane | Command | Preconditions and evidence | Periodic execution |
| --- | --- | --- | --- |
| Browser integration | `npm run test:e2e:portal` | Disposable app/source fixtures; scenario catalogue, all selected case outcomes and screenshots | Nightly |
| Real development identity provider | `npm run verify:identity:host` | Docker, browser CA tooling and a private temporary directory; isolated Keycloak accounts, HTTPS, logout, refresh, revocation and outage receipt | Nightly, independently eligible after a browser-test failure |
| Connected source | `npm run test:e2e:live` | Explicit trusted origin, actual App user, repository and source IDs; read-only by default with separate explicit write opt-in | Manual |
| Telemetry contract replay | `npm run test:e2e:telemetry` | Free loopback ports and disposable Docker project; synthetic event/metric replay, deduplication, model/skill fields and estimated-cost provenance | Manual |

The telemetry replay removes its own containers and volumes. It does not configure a runner exporter, access a model provider or establish actual usage/billing. The real-provider identity receipt likewise does not establish GitHub consent or production identity custody. Read each lane's limits alongside its result.

The separate connected-source suite remains manually invoked with `npm run test:e2e:live` and requires explicit HTTPS origin, repository, issue and development test-account configuration. Its ordinary-comment case is skipped unless `LCC_E2E_ALLOW_COMMENT=true`; enabling it publishes one explicitly selected comment and requires checking the source receipt. Recovery cases are read/reconcile-only. Do not schedule this suite or treat a skipped case as a pass. The detailed configuration and limits are in [`tests/README.md`](../../tests/README.md).

Reports omit traces, video, browser storage and HAR files from live-source runs. The scheduled fixture and provider artifacts must remain free of secrets, callback material and credential-bearing logs. Provider screenshots and test evidence are bounded to the isolated development identity suite.
