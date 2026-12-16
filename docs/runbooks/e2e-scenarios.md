# E2E scenario portal

Run the disposable browser scenarios locally with:

```sh
npm run test:e2e:portal
```

The Playwright HTML report is written to `test-reports/browser/`. The structured scenario portal is written to `test-results/product-behaviours/<run-id>/index.html`, with machine-readable `structured-behaviours.json` and ProductShape verification evidence beside it. The portal derives its scenario catalogue from `tests/product-behaviours/bindings.json` and the linked structured behaviours, so scenario identity, Given/When/Then clauses, test mappings and evidence limits stay connected to their owners.

The catalogue covers the nine structured behaviours currently declared in the ProductShape binding ledger; it does not claim to catalogue every browser test or all product behaviour. Each scenario shows its Given, When and Then clauses, mapped Playwright test-title prefixes for the executed lane, links to its structured behaviour and requirement, and the latest result for that run. The report also includes an unbound-check summary and a complete title/outcome index for every Playwright case in the run, without assigning unbound checks to invented behaviours. A skipped case is **inconclusive**; a scenario with no mapped case in that lane is **not run**. Fixture results are integration evidence and do not establish connected-user source acceptance or accept the draft Product Change.

The `E2E scenario portal and development identity` workflow runs on demand through `workflow_dispatch` and nightly. It runs the disposable browser scenarios and the existing isolated Keycloak provider suite, then retains Playwright reports, structured behaviour evidence and safe screenshots as a downloadable `lcc-e2e-evidence` workflow artifact. The artifact includes the generated portal at `test-results/product-behaviours/<run-id>/index.html`. The scheduled job has read-only repository permission and does not run connected-App source scenarios.

The separate connected-source suite remains manually invoked with `npm run test:e2e:live` and requires explicit HTTPS origin, repository, issue and development test-account configuration. Its ordinary-comment case is skipped unless `LCC_E2E_ALLOW_COMMENT=true`; enabling it publishes one explicitly selected comment and requires checking the source receipt. Recovery cases are read/reconcile-only. Do not schedule this suite or treat a skipped case as a pass. The detailed configuration and limits are in [`tests/README.md`](../../tests/README.md).

Reports omit traces, video, browser storage and HAR files from live-source runs. The scheduled fixture and provider artifacts must remain free of secrets, callback material and credential-bearing logs. Provider screenshots and test evidence are bounded to the isolated development identity suite.
