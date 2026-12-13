# Issue 56: connected-user delivery evidence

On December 11, 2026, the existing development application read a real proposal,
PR and integration through its connected GitHub user. The read used no operator
GitHub token and sent no source command or comment. The selected source issue was
issue #53; this qualifies the shared delivery-evidence reader, independently of the
owner's separate acceptance of #53's configuration feature.

## Source binding

Repository `juangcarmona/lighthouse-control-center`, numeric ID `1425429121`.
Main is `2c0c1e89023de42bdf6576848f2dcbcce4498791`; the running preview is
`9a91bf1621b4e81404a69515a147d1f377d0d220`. Both commits have Git tree
`acec20a98cacd1a9a8bdcd1b5e810329fd4cf50c`. This increment adds an acceptance harness and documentation. It also pins the
already-qualified Microsoft.Bcl.Cryptography10.0.16 correction from PR278 and
regenerates its four NuGet lockfiles to unblock NU1903. The local checkout was
rebuilt and verified; the running development application was not replaced.
Lighthouse packages, workflows and execution policy were not upgraded.

The [sanitized response](source-delivery.json) retains source/observation times,
issue identity, checks, exact attempts and artifact metadata:

- [Proposal PR147](https://github.com/juangcarmona/lighthouse-control-center/pull/147)
  is closed unmerged. Its integration remains unconfirmed with no integrated SHA.
- [Implementation PR197](https://github.com/juangcarmona/lighthouse-control-center/pull/197)
  has source head `1884d299db40aace5d0867b3c2499de412e75ce8` and exact integrated
  commit `0069825d17719f4cee07672b7c8461e43f6f1322` on `main`.
- [Post-merge verification](https://github.com/juangcarmona/lighthouse-control-center/actions/runs/43957187988)
  and foundation run43957187915 belong to that integrated commit, attempt1,
  default branch and push event. The current branch tip is a separate revision.
- Artifact14272284019 is listed as `sofa-web-evidence`; its contents/provenance
  are not verified. The older stage input/result artifacts remain unavailable,
  with explicit reasons. No successful stage result is reconstructed.

## Acceptance matrix

| Issue criterion | Evidence and limits |
| --- | --- |
| Connect issue, proposal, PR/head, checks, decisions and resulting evidence | The live reader follows explicit issue/conversation references to PR147/197, distinguishes head/integration and retains exact checks, runs and artifact IDs. Proposal text/source references remain in the issue/conversation and canonical PR; unavailable stage contents stay unavailable. Controlled native tests cover validated stage-result association. |
| Distinguish generation, review, implementation, authorization and integration | The UI keeps PR-head reviews separate from integration. The live result explicitly declines to infer protected approval, integration authorization, artifact provenance or accepted delivery. |
| Offer only supported shared actions | The actual application explains unavailable typed Implement/Integrate/Review controls and exposes no buttons for them. The case observes GET-only application API requests. It does not exercise a future supported mutation. |
| Preserve the six-stage lifecycle | The current shared controls and documented lifecycle remain unchanged. No added approval stage or local policy fallback. |
| Show the exact post-integration commit and checks | Actual PR197's merge revision and exact checks/push attempts are asserted against an independently selected GitHub merge SHA. An unmerged proposal's test-merge SHA cannot substitute for integration. Deployment evidence remains unavailable. |
| Changed head, stale checks, failed integration, human gate, missing artifact and actual source result | Seven browser handling cases and 46 retained native tests cover the negative/revision/authority boundaries. Two live cases establish anonymous denial and the actual connected-user integration read. These evidence classes remain distinct. |

This matrix qualifies the existing observation and capability boundary. It does
not implement a proposal archive viewer, verify artifact contents, add later-stage
commands or approve a particular delivery. The historical broader proposal is
preserved at head `2a2f00ff8d699a769bc03482434e623a9a642662`; unsupported capabilities
do not become authorized requirements through quoted draft instructions.

## Reproduce the live case

Use the existing development CA, isolated browser trust profile and configured
development test account as described in [tests](../../../../../tests/README.md).
Select these public source facts in addition to the required private login setup:

```sh
LCC_E2E_REPOSITORY=juangcarmona/lighthouse-control-center \
LCC_E2E_ISSUE=53 LCC_E2E_DELIVERY_PR=197 \
LCC_E2E_UNMERGED_PROPOSAL_PR=147 \
LCC_E2E_MERGE_REVISION=0069825d17719f4cee07672b7c8461e43f6f1322 \
npm run test:e2e:live -- --grep 'live delivery evidence|live anonymous denial'
```

Missing selection is inconclusive; invalid or changed source facts fail. The case
has a direct FR-DELIVERY-EVIDENCE requirement annotation. It does not create or
accept a structured ProductShape behaviour. The existing ProductShape reporter
continues to report only its declared bindings.

## Checks and captures

Two live tests passed, with zero skipped. Seven browser cases passed, including
the light/dark narrow/desktop handling matrix, authority loss, changed head,
failed integration and missing artifacts. Forty-six existing native tests passed
against the retained Release test assembly in the accepted practice-history
worktree; that assembly was not rebuilt in this increment. Eight focused Node projection checks and all 161 Node tests passed. The full
Node suite initially rejected an unsafe temporary parent; its unchanged-source
repeat passed with the owned temporary directory set to mode0700. No assertion
or protection was weakened. The [verification record](verification.json) binds the harness and
image hashes. Full local `npm run verify` then passed: 161 Node, 420 freshly built native
and 204 browser tests, with zero skipped. Final locked restore also passed; the
five-file NuGet correction is identical to PR278. Hosted CI and independent review
of the added harness remain separate from this running-application qualification.

The four actual viewport captures contain source data after authentication;
login forms, cookies, tokens, traces and private configuration are excluded.
Desktop light and narrow dark captures were visually inspected.

| Theme | Desktop | Narrow |
| --- | --- | --- |
| Light | [1440px](live-integration-1440-light.png) | [390px](live-integration-390-light.png) |
| Dark | [1440px](live-integration-1440-dark.png) | [390px](live-integration-390-dark.png) |

An initial private diagnostic stopped on missing Node CA trust. The trusted-CA
repeat and final explicit tests passed; the first diagnostic is not represented
as a successful run. No certificate bypass was used. No Lighthouse package adoption, source permission change, workflow activation or
production deployment occurred. The initial NU1903 restore failure remains
recorded; the patched locked restore passed without disabling audit.
