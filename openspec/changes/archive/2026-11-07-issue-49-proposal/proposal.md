# Proposal

<!-- pdac-scope: cited -->

## Why

The owner needs authenticated access to the operational workspace and a separately verified GitHub account before production identity is available. The existing anonymous read-only observer and empty Aspire AppHost do not provide that boundary.

## What Changes

- Compose a dedicated, pinned development Keycloak and the LHCC workspace in the existing Aspire solution, with separated test configuration and phone-reachable HTTPS endpoints.
- **BREAKING**: the operational workspace and observation API require an authenticated configured owner. The new workspace replaces anonymous operational serving in the supported development composition; it does not upgrade the legacy server with privileges.
- Add external-provider sign-in, an explicit profile-specific assurance/session policy, server-held credentials, sign-out and fail-closed access explanations.
- Add an explicit GitHub user connection, visible acting account and server-side configured-repository permission checks. Connecting or reconnecting never requests repository work.
- Use the adopted Lighthouse identity guidance and retain actual provider, source-identity and real-device evidence during implementation.

## Capabilities

### New Capabilities

- `identity-environments`: isolated development identity composition, externally configured issuer compatibility and identity verification evidence.
- `owner-access`: owner-only operational reads and writes, bounded authenticated sessions and accessible private-network entry.
- `github-user-connection`: explicit source-account association, verified acting identity and current repository authority.

### Modified Capabilities

None. Existing `factory-overview` and `delivery-verification` capabilities are now present on the current base. The former remains the separate legacy read-only observer contract; the authenticated successor preserves its observation data under the new owner/source boundary. ProductShape remains the product authority.

## Impact

Add a proposed `src/Lhcc.Web` ASP.NET Core application and focused .NET tests. Change `src/Lhcc.AppHost`, the supported startup documentation, solution references, verification scripts and CI. Preserve the observation response contract and source-evidence presentation from `src/web`/`src/observation`, but perform new-workspace collection through the connected user rather than operator GitHub CLI credentials. Retain legacy tools only as explicitly separate, non-privileged tools; do not start their anonymous listener in Aspire.

Use the existing .NET 10 / Aspire 13.6.1 baseline, OIDC middleware 10.0.14 and the owner-supplied Keycloak 26.8.1 digest. No execution database, supervisor, command journal, command dispatch or new scheduler is introduced. Development sessions and source connections are deliberately process-local and lost on restart. Production identity provisioning and durable secret recovery belong to #58.

Juan accepted .NET and Aspire for LHCC; ADR-0009 records that direction in this PR. The Lighthouse `dotnet-backend` profile is selected, while its application and required checks remain implementation work.

Product basis: UC-ACCESS-FACTORY, FR-AUTHORIZED-ENTRY, QR-EXECUTION-SECURITY, QR-MOBILE-OPERATIONS, BR-LAN-PRIVILEGE-BOUNDARY and CON-TRUSTED-LAN under `docs/product/model/`, as applied by CHG-AUTHENTICATED-OPERATIONS-001. Preserve accepted ADR-0006. Juan accepted ADR-0007 on 2026-10-31; its status is recorded in this PR pending merge. ADR-0008 remains Proposed.

Issue: <https://github.com/juangcarmona/lighthouse-control-center/issues/49>. The owner explicitly authorized implementing #49 and necessary dependencies on 2026-11-07, including lifting its development `future` hold, based on this reviewed proposal. The authorization is recorded in issue comment 6706085004. Production remains separate; actual provider/source evidence and protected gates remain separate. The owner subsequently confirmed desktop source observations, deferred physical-phone rehearsal and requested password-only development login; the design and evidence index record those decisions and limits.

## Product grounding

<!-- pdac:cite id="UC-ACCESS-FACTORY" digest="sha256:a1636b3cd8f0bce9d58c51beca3b349491e8e1f50de2cd10366f9effc9ce46a7" -->

<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

<!-- pdac:cite id="CON-TRUSTED-LAN" digest="sha256:e9cb07b2f01016597b13223fa0f517b9be7f56b26354042f99fc79591e124edd" -->

<!-- pdac:cite id="FR-AUTHORIZED-ENTRY" digest="sha256:90943b9c51f1f2d1e3c32824b78cfbf0fd02388c5a4a6a8f4aacbd4d17f2a961" -->

<!-- pdac:cite id="QR-EXECUTION-SECURITY" digest="sha256:1c04a801f62645e0b690430a97f87331fcc4659c2730e87e7688f41bec43e0eb" -->

<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->
