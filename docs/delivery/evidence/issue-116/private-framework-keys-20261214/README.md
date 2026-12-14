# Owner boundary fixture key isolation

This receipt records the test-only isolation for issue #116. It binds the checks to source commit `de57c8479b4d5e79cebea3c816fbeb2b0563ae10` and the `OwnerBoundaryTests.cs` blob recorded in [the receipt](verification.json). The fixture creates a private `framework-keys` directory, configures ASP.NET Data Protection to persist there, and asserts the resolved XML repository path. Existing production provider registrations and test assertions are unchanged.

The focused final-source run passed 29/29 owner-boundary tests. `npm run verify` passed 162 Node tests, 425 .NET tests, and 209 browser tests. Its process began at `f177b5f95142aaa618b0664ef62203d01366a2cf` with the modified fixture tracked but uncommitted; the source commit was created during the run, with no source-byte changes between start and finish. The receipt gives the exact log hashes and the commit timing.

The first one-case sign-in/callback diagnostic passed before a text-only alignment of import, variable, and service-registration order to the reviewed #119 fixture hunk. The final-source focused and full-suite runs followed that alignment. The diagnostic log is retained, but its source-file hash was not captured at invocation; it is supplementary and does not replace final-source evidence.

ProductShape validation reported four distinct existing `PRODUCT029` relationship warnings in the active access-continuity change; the same four were printed again by citation verification. ProductShape doctor reported zero errors and zero warnings. OpenSpec citation verification reported 96 stale citations across 83 documents, including two in the existing #116 product-behaviour proposal. These are unrelated to this fixture-only change. No model or citation file was edited.

The full run emitted the Aspire CLI's standard telemetry notice. The invocation did not set `ASPIRE_CLI_TELEMETRY_OPTOUT`; no provider authentication, source requests, shared-service restart, or deployment was performed. Local verification does not establish hosted CI or broader #116 application/runtime acceptance; those remain separate.
