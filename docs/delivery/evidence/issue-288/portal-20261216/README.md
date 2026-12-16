# Issue #288 portal rendering evidence

This receipt records the focused browser run and visual review for portal source revision `42e0440adfcc5b9e4f93122f08bc13831ddc837f` (branch `feat/288-e2e-scenario-portal`). The generated report is `test-results/product-behaviours/2026-12-16T00-57-44.018Z/index.html`; its embedded revision matches that source commit.

The run selected `account visual contract light 1280: generated shell aligns without clipping` from `tests/browser/account.spec.mjs`. It reported 1/1 selected case passed, with no failures or skips. This is a focused browser smoke check, not a run of the 209-case browser suite. No ProductShape scenario mapping is associated with that selected account-shell check, so the report correctly leaves all 16 catalogue entries not run for this selection.

The catalogue contains 16 draft ProductShape examples: 8 with fixture mappings across 20 declared title prefixes, 7 with connected-source mappings across 9 prefixes, and 7 with no executable mapping in either lane. These are traceability counts; the seven unmapped work-command examples are not claimed as implemented or tested. The connected-source lane was not run and no source mutation was attempted.

The screenshots below show the generated portal at desktop and narrow viewport widths under light and dark color schemes. Each is a full-page capture of the same report revision and selection.

- [1440px light](portal-1440-light.png)
- [1440px dark](portal-1440-dark.png)
- [390px light](portal-390-light.png)
- [390px dark](portal-390-dark.png)

The report contains no traces, video, browser storage, HAR, credentials or provider session data.
