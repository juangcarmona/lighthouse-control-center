# Issue 54 output-token recovery evidence

This receipt records the protected-source recovery fixes reviewed against `main` at `26ba59eb169312b70a34217062aea91178517288`. The branch started at `1bc04e660bcfe4ee15914af7e890807254ea3b77`; the source candidate commit is recorded in `verification.json`. The final receipt-only commit follows it.

The run, artifact inventory, and artifact ZIP requests now bind rejected-credential handling to the access-token snapshot actually sent. If an old request returns 401 after refresh installed a replacement credential, the callback refuses to revoke the new grant and the result remains unavailable. Successful run responses whose JSON root is `null`, an array, a string, a number, or a boolean are unavailable before artifact reads. Health clears and aborts output-token reads while source authority is being rechecked, suppresses values until authority is verified, and retries unavailable evidence on explicit Refresh. Existing exact run/attempt correlation, event pairing, and bounded ZIP handling remain in place.

## Verification

Commands ran in this order with `TMPDIR=/tmp/lcc-214-tests.EAajNt`:

1. `dotnet test tests/Lhcc.Web.Tests/Lhcc.Web.Tests.csproj --no-restore --filter FullyQualifiedName~RunOutputTokensTests` — 28 passed, including delayed 401 responses for run, inventory, and ZIP reads plus five malformed JSON root shapes.
2. `npx playwright test tests/browser/health.spec.mjs` — 18 passed. This includes denied permission then same-scope restoration while a stale token response is pending, explicit retry after unavailable evidence, and visual contract checks at 1440×900 and 390×844 in light and dark themes.
3. `node scripts/verify-runtime.mjs` — `Lhcc.Runtime.Tests` 38 passed and `Lhcc.Web.Tests` 410 passed.
4. `npm exec --yes --package=impeccable@4.10.0 -- impeccable detect --json --changed` — `[]`.
5. `npm test` — 161 passed.
6. `npm run lint:docs` — 546 Markdown files, zero issues.
7. JSON receipt parsing, `git diff --check`, and SHA-256 capture — passed; current input and screenshot hashes are recorded in `verification.json`.

An earlier `npm run verify` attempt on this candidate stopped at `verify:dotnet` with Aspire fatal CLR code `0x80131506`. The verification scripts and flags were left unchanged; the dedicated runtime test command above completed successfully. This earlier failure remains visible in the JSON receipt.

The four sanitized screenshots are in [`screenshots/`](screenshots/). Each image shows the explicit browser-fixture label and synthetic run data; SHA-256 values are recorded in the JSON receipt. They cover desktop/mobile and light/dark layouts. The remaining acceptance limit is unchanged: no live application-user/provider read or user acceptance is claimed, and issue 54 remains open.
