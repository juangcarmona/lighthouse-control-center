# Lighthouse Control Center development identity and workspace

The supported application uses one HTTPS workspace and an external OpenID Connect issuer named in private configuration. The repository provisions no identity provider; production uses the shared `household` realm. Repository workflows and agent execution remain independent. Production storage, credentials and deployment belong to release work.

## Prepare private configuration

On a Linux x64 host, install Node 22+ and .NET 10. `npm ci` supplies the exact Linux x64 Aspire CLI paired with the AppHost SDK; no global CLI installation is required.

Create a private JSON file outside the checkout, in a directory owned by the application user with mode 0700, and point `LHCC_CONFIG_FILE` at its absolute path. The file holds one `Lhcc` section:

```json
{
  "Lhcc": {
    "Origin": "https://<application-host>:<port>",
    "Identity": {
      "Mode": "External",
      "SessionDirectory": "<private directory>",
      "SessionKeyDirectory": "<separate private directory>",
      "External": {
        "Issuer": "https://<issuer-host>/realms/<realm>",
        "ClientId": "<application client>",
        "ClientSecret": "<private client secret>",
        "OwnerSubject": "<exact owner subject>"
      }
    },
    "Repositories": ["<owner>/<repository>"]
  }
}
```

Register the exact callback `<origin>/signin-oidc` with the issuer client. Choose explicit HTTPS application and issuer origins and keep TLS keys, the client secret and this file private. Then run:

```sh
LHCC_CONFIG_FILE="$HOME/.lighthouse-control-center-private/workspace.json" npm start
```

Sign in as the configured owner. The configured `(issuer, subject)` admits the owner only; preserve the exact owner subject rather than mapping an account by email. The external profile requires assurance 2/MFA. The `Development` profile, which requests assurance 1, exists for deterministic tests and is not a supported deployment mode.

## Connect the real GitHub user

Create a separate **development GitHub App** in [GitHub developer settings](https://github.com/settings/apps/new). Use the configured application origin as its homepage and the exact callback:

```text
https://<application-host>:<port>/connections/github/callback
```

Configure repository permissions Metadata/read, Issues/read-write and Actions/read, expiring user access tokens, and no webhook. Install it only on the designated test repositories. These permissions cover observations and ordinary issue reads. The shared issue-action contract additionally reads Contents, Pull requests and Actions variables, requires the intended numeric App ID, and may require Actions/write for supported dispatch operations: follow [issue controls setup](issue-controls.md) before expecting action eligibility. A successful issue read does not establish those additional grants. Administration and contents-write remain unnecessary for this slice. A GitHub App registration alone does not constitute user consent.

Add its **client ID** and **client secret** to the private configuration, alongside `Lhcc.Identity` and `Lhcc.Repositories`:

```json
{
  "LHCC": {
    "GitHub": {
      "ClientId": "operator-supplied-development-client-id",
      "ClientSecret": "operator-supplied-private-client-secret"
    }
  }
}
```

Merge that fragment into the existing private file; preserve its identity, certificates and repository allowlist. Supply both fields or leave both absent. Restart the workspace, sign in and choose **Connect GitHub account**. Complete GitHub's user authorization in the browser. Confirm a different acting account explicitly before replacement. Verify the displayed numeric user identity, repository permission result and check time.

Keep generated client secrets, GitHub grants and TLS keys out of issues, PRs, chats, screenshots and tracked files. The application has no operator `gh`, PAT or installation-token fallback. Linking, checking, disconnecting and signing out do not post issue comments, change labels or request workflows. Native GitHub links remain source inspection paths; source command controls are separate work.

After accepting changed App installation permissions in GitHub, open **Account → Session, disconnection and sign-out → Refresh GitHub permissions**. This explicitly renews the connected user's credentials before their normal expiry and verifies the same numeric GitHub identity. It preserves the account association, protected action receipts and session's absolute deadline. Repository permissions are read again from GitHub; a successful refresh does not itself prove a new grant or action eligibility. A failed refresh is shown explicitly; revoked credentials require reconnection.

A read started before rotation may be rejected after GitHub invalidates the previous token. That observation remains unavailable; its old credential cannot revoke the newer grant. A rejection of the current credential still disconnects the account. If the retained grant has already been removed, choose **Connect GitHub account** and authorize the same App again; refreshing cannot recreate a removed connection.

## Session and failure behavior

The browser holds an opaque Secure/HttpOnly owner cookie. Provider and source tokens stay server-side. The access-continuity development candidate expires after two idle hours or twelve hours from the original provider authentication, whichever comes first. Provider renewal retains that original absolute deadline. The development realm must have matching SSO limits; external-provider constraints remain authoritative. Observation/account polling does not extend it. Identity-provider authority is checked online at least every five minutes; a due failure blocks protected access, and recognized revocation destroys local authority.

Local sign-out and disconnect require CSRF-protected POSTs and remain available during provider outage. Sign-out removes the application session. Explicit GitHub disconnect removes the retained source grant and prevents its reuse by active or future sessions. The provider may retain its own browser SSO session; the next Lighthouse Control Center sign-in still requires a fresh password in development; the external profile still requires MFA. GitHub's separate grant can be revoked in [authorized GitHub Apps](https://github.com/settings/apps/authorizations). Restart preserves valid protected sessions and the independently retained source grant. Every restored session requires fresh online provider verification; reused GitHub identity and repository permissions are checked again before source access. A recognized source revocation removes the retained grant.

`npm start` restores/builds the pinned Release AppHost, then executes that exact assembly. Its application dashboard is disabled. Calling `dotnet run` directly can invoke Aspire's CLI setup/run hook and select another configuration; the launcher avoids that path. AppHost starts the workspace, with no execution database, supervisor or anonymous legacy listener. Aspire's stopped project-rebuilder helper is development tooling.

## CI and physical-device acceptance

```sh
npm run verify
```

PR/push CI runs `npm run verify`. The separate `E2E scenario portal` workflow runs only nightly or by manual request; it is not a PR/push trigger or a required merge check.

The deterministic lane checks real middleware with signed synthetic issuer responses, callback forgery/replay, session deadlines, permission/callback isolation, no source fallback and module/compiler gates. Linked/insufficient source UI states are explicitly browser fixtures. Safe screenshots and summary receipts go to `test-results/identity`; no HARs, traces, callback screenshots or raw browser call logs are retained.

The owner confirmed actual GitHub connection and operations data on a computer on2026-11-07 and deferred additional physical-phone rehearsal. Insufficient/revoked source states have deterministic transport coverage; no actual owner grant-revocation rehearsal is claimed. For optional future device verification, use a phone on LAN/VPN to:

1. Reach both trusted HTTPS application and issuer addresses.
2. Complete owner sign-in, inspect the separate GitHub acting account and permissions, and finish source linking.
3. Sign out and confirm direct workspace/API access is denied.
4. Record device/browser, time and safe post-callback outcomes. Keep codes, secrets and provider-setup screens out of evidence.

Phone-width emulation does not prove these device steps. A successful unit suite, issuer discovery or synthetic source UI does not close the actual-source/device acceptance.

## Stop and rollback

Stop the launcher/AppHost to stop its workspace. Process-local sessions and connections are discarded. Rollback never requests workflow cancellation or silently starts an anonymous observer. The historical `npm run observe -- owner/repository` CLI is separate read-only tooling using the operator's explicit `gh` authorization.

For the later #48 explicit-control capability, additional App permissions and separate protected command storage are described in [Development issue controls](issue-controls.md). Its accepted persistent journal does not change authentication/session credential lifetime.

## Access-continuity storage and migration

The private configuration names two separate private directories, configured as `Lhcc:Identity:SessionDirectory` and `Lhcc:Identity:SessionKeyDirectory`. Existing private configurations must add those settings before starting the candidate. Create each directory as the application user with mode0700, outside the checkout and published application; keep files and keys private. They are separate from the command journal and its key directory.

The store protects server-held provider session tickets and the owner-bound GitHub grant. It persists no browser observation projection, pending OAuth transaction or action eligibility. Protect and recover the data and key directories together; missing, unsafe or corrupt storage must block access. Never print their contents into troubleshooting output. Loss of the key ring requires fresh authentication and source consent.

The previous binary held credentials only in memory and cannot export them for this migration. The first upgrade therefore needs one fresh owner login and GitHub connection. Subsequent application restarts must preserve a valid session, and session expiry alone must not require another GitHub consent for the same admitted operator. Verify this separately from browser fixtures. The candidate's [Product Change](../product/changes/active/chg-access-continuity-001/change.md) and [Proposed ADR-0011](../architecture/09-architecture-decisions/0011-preserve-verified-access.md) retain the requested behavior and review boundary; production custody remains #58.
