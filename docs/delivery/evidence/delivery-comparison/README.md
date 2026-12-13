# Fleet delivery comparison evidence

This #54 increment follows the operator's request to compare November and December across five repositories using the retained delivery history merged in PR #274. It extends the existing FR-PROJECT-HEALTH, UC-INSPECT-PROJECT-SIGNAL and BR-EXPLAINABLE-SIGNALS presentation. It does not complete #54's other metric families or #157's accepted-delivery/deployment producers.

## Scope and reproducibility

Use the [delivery-history runbook](../../../runbooks/delivery-history.md). The fleet comparison reads the existing permission-gated monthly endpoint, at most forty sequential reads across twenty configured projects. Reports are reduced in memory; frozen inputs and issue payloads are not retained by the comparison or saved in browser storage. Known denied projects remain unavailable without a snapshot request. An account mismatch, unbound denial or refresh invalidates pending comparison reads and removes private results. A repository denial with the exact current scope, actor and repository clears both periods of that project while preserving other authorized projects. Collection, scheduling, credentials, source authority and runtime execution remain unchanged.

The OpenSpec change records planning before implementation. The accepted product requirement's current digest is recorded by ProductShape in `verification-evidence.json`. No domain lifecycle transition occurs and no canonical structured behaviour specifically covers fleet history comparison; the evidence is requirement-level. Architecture inspection found no new component, persistence owner, deployment shape or authority boundary: a browser projection reuses the already documented retained-month read path. No new ADR or architecture policy is needed.

## Verification scenarios

The browser regressions cover five projects and two periods, issue creations versus repeated closure events, duplicate PR merge observations, censored SDK means, elapsed human/agent reservations, exact month/day navigation, safe source text, zero versus missing activity, failed rereads, definition changes, stale snapshots, unsupported/duplicate days, partial historical windows, incomplete empty state histories, denied projects, account replacement, source-account mismatch, period changes, identical months and the twenty-project bound. The existing project history tests exercise exact issue links, denial and late account responses. All changed reads are GET requests; no repository operation is introduced.

Full repository checks cover the authored browser graph, host build/static registration, existing source authority/private-store tests, security, ProductShape, OpenSpec, ArcShape and the browser suite. The first verification attempt stopped at two identity setup tests because the inherited temporary directory has a group-writable ancestor. Repeating with `TMPDIR=/tmp` uses the existing root-owned sticky temporary directory and preserves the original permission checks. Check results and exact source fingerprints are recorded separately.

## Real retained observations

`real-data-qualification.json` records only aggregate metadata and SHA-256 fingerprints of the ten actual November/December snapshots for Control Center, Lighthouse, DomusMind, Raccord and ScoreMap. Offline execution of the actual browser binding/summarization functions matches source daily creation/closure totals, unique observed PR merges and retained SDK lead-time means. UI/source-account functions are throwing stubs and are not invoked by this offline calculation. This proves projection compatibility with real retained data; it does not establish authenticated web acceptance. Private issue records and frozen inputs remain outside the repository. Lighthouse's November issue journeys remain incomplete.

## Visual and writing review

Before/candidate screenshots use the same explicitly marked demonstration fixture, with the original Health module loaded from main `3ef8fa5f65acaa43aa1371a8a2a9257b8bb5b2fc` for the before capture. The candidate presents two labelled periods per project, compact daily activity strips and sample/elapsed-time rows. Narrow layouts stack the periods. Sources, technical definitions and formulas stay in disclosures. The Lighthouse audience policy's Plain English, Humanizer and Taste fallbacks guide manual review; no external helper or retired agent-toolkit instruction was loaded.

The capture test uses the real `lcc:appearance` preference and asserts the resulting theme before collecting light/dark at 1440px and 390px. Axe, page overflow and computed layout evidence accompany the images. Review checks shell density, typography, period alignment, incomplete/missing data treatment and readable source disclosures. An existing empty Actions strip needed its missing group role for its accessible name; the assertions remain enabled. Automated and manual fixture review do not establish the owner's visual approval.

## Independent review correction

The first independent review of candidate `2945dd80db4d84c83fc3cd02329dcc4b0956b4fa` requested changes: the account catalog confirms Issues and Actions access without confirming Pull requests access, so one repository's valid delivery denial incorrectly cleared the whole fleet. The correction removes every retained period of the denied project and skips its remaining reads while continuing other authorized projects. Disconnection, identity mismatch, malformed denial and denial without explicit current account scope still clear the entire comparison. The existing global-denial and account-change assertions remain enabled. New regressions cover denial on either selected month, removal of an earlier successful period and a denial missing its scope. The original source/check receipts remain in this directory; current correction receipts are under `review-correction/`.

## Remaining acceptance

Independent PR review, exact-head forge CI, integration and actual connected-user acceptance are separate receipts. This candidate leaves the active development preview on its previously qualified revision until integration is authorized. No release, production deployment, accepted delivery, active engineering effort, autonomy rate or improvement percentage is inferred from this comparison.
