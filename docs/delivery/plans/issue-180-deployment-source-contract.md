# Issue #180: proposed deployment evidence contract

Status: proposed for maintainer, deployment-source and GitHub App-owner review. This is a proposal only. It does not update the accepted ProductShape model, create `.lighthouse/project-health.json`, change App registration or user consent, implement a source reader or Health UI, or establish that a deployment is live. [Issue #180](https://github.com/juangcarmona/lighthouse-control-center/issues/180) remains open.

The current Health source is bounded GitHub Actions observation, not deployment evidence; [the project-health runbook](../../runbooks/project-health.md) says that workflow success is not deployment or accepted delivery. The accepted [project-signal use case](../../product/model/use-cases/uc-inspect-project-signal.md) requires traceable sources, limitations and unknown values. This proposal stays within that boundary.

## Declaration candidate

Each configured repository could maintain `.lighthouse/project-health.json` on its default branch. The candidate version below makes project kind and stage mapping explicit. The path is not present in the current repository, and the example is not an implemented schema.

```json
{
  "schemaVersion": 1,
  "projectKind": "application",
  "projectIdentity": "payments-service",
  "targets": [
    { "stage": "pre", "githubEnvironment": "pre-production" },
    { "stage": "production", "githubEnvironment": "production" }
  ]
}
```

`projectKind` is either `application` or `tooling`. `projectIdentity` is a repository-owner declaration for the service or project represented in Health; it does not grant access or prove that a deployment serves that project. Each target maps a presentation stage (`pre` or `production`) to one exact, case-sensitive GitHub Deployment environment name. Whether the owner-facing labels should be PRE/PRO/production, and whether a project needs a separate stable identity value, remain review questions. A distinct third stage requires a reviewed schema extension; names must not be silently equated.

For `tooling`, an explicit `projectKind: "tooling"` and empty `targets` may support **not applicable**. An application may declare `deploymentIntent: "not-deployed"`; Health must label that as an owner declaration with its source commit and observation time. An absent, malformed, unsupported or unreadable declaration is **unknown/unavailable**, not not applicable. A bounded empty deployment response is also **unknown**, never proof of not-deployed. A contradictory successful receipt makes the declaration **conflicted** until reviewed. The exact negative-declaration rules still need source-owner review.

Read the declaration from an exact default-branch commit through the configured repository and the connected user's current effective App authority. A missing default-branch ref, wrong repository identity, malformed data or stale/denied read preserves its reason and does not fall back to a checkout, operator PAT or public response. A declaration is data only: it does not authorize deployment, alter a gate, or create a permission grant.

## Deployment source and bounded receipt

The proposed first producer is the GitHub Deployments API. For each declared exact environment, the earlier candidate bound is at most 30 deployment records and the latest statuses for at most the 10 newest deployment IDs. Keep this cap subject to owner/source review; reaching a bound means incomplete coverage, not a complete history. Trends and frequency belong to #157 and require separate retained comparable receipts.

A receipt should retain the canonical repository full name and numeric ID, declared project identity and declaration commit, exact target environment, deployment ID, source ref and SHA, latest status ID/state/time, source URL and observation time. Include a workflow run/attempt only when GitHub source relations independently identify it; otherwise leave those values unknown. Keep deployment creation time distinct from status time and observation time. A Deployment record or successful status is source evidence, not proof the service is currently live. Do not infer success from a green Actions run, merged PR, branch name or workflow name.

| State | Minimum evidence |
| --- | --- |
| Observed deployment | Exact mapped environment and repository identity plus a deployment whose latest source status is `success`; show source SHA and status time without claiming current liveness. |
| Recent deployment failed | Matching latest attempt has `failure` or `error`; retain any earlier observed success separately. |
| In progress | Matching latest status is `queued`, `pending` or `in_progress`; show the exact source status and time. |
| Declared not deployed | A valid, current application declaration explicitly says `deploymentIntent: "not-deployed"`, with no contradictory successful receipt. |
| Not applicable | A valid, current declaration explicitly classifies the repository as non-deploying tooling. |
| Unknown/unavailable | Declaration, permission, source response, mapping or bounded coverage cannot establish another state. A temporary failure may retain a prior receipt as stale with its original source times. |
| Conflicted | Current declaration and retained source facts contradict one another; expose the conflict and do not choose a verdict silently. |

Keep `inactive` as its own GitHub source state; it is not success. Sort and deduplicate statuses using validated source timestamps and IDs. Reject mismatched repository, environment, ref or SHA rather than associating a nearby record. Refresh and drill-down are GET-only. The GitHub API exposes the source status vocabulary and its latest-status semantics in [deployment status documentation](https://docs.github.com/en/rest/deployments/statuses#list-deployment-statuses).

## Authority and permission handoff

The repository already has a `ContentsRead` field in `ControlAuthority` and existing source readers use it to gate content reads ([grant mapping](../../../src/Lhcc.Modules.Workspace/Source/RepositoryAccess.cs), [content-path checks](../../../src/Lhcc.Modules.Workspace/Source/SourceControlAccess.cs)). That is code support for checking the current connected App installation's contents grant; it is not evidence that a specific account or repository currently has that grant, and it does not implement deployment collection. The current `ControlAuthority` does not expose `DeploymentsRead`, and the source transport does not authorize deployment endpoints.

GitHub documents `Deployments: read` for fine-grained tokens on [List deployments](https://docs.github.com/en/rest/deployments/deployments#list-deployments) and [List deployment statuses](https://docs.github.com/en/rest/deployments/statuses#list-deployment-statuses). The endpoints can serve public resources without those permissions, so public visibility must not be reported as connected-user App consent. For configured private sources, any required permission change needs an explicit App-registration and connected-user consent review. Adding a `DeploymentsRead` property or reading an API response cannot grant that permission by itself.

Before collection, the future reader must bind the acting account, selected installation, numeric repository ID, App identity and authorization generation, then check the required current grants for that exact scope. Denied remains denied; provider or identity failure remains unavailable. Do not substitute public API access, a maintainer CLI token or another user's grant for the connected user's authority. The deployment permission and consent handoff remains unresolved.

## Historical example and qualification gaps

The earlier #183 proposal retained DomusMind deployment `7386198849`, commit `2521478d154c88f42839a3344442b8a86e865a4e`, environment `production`, and status `20819751761` as a historical candidate example. See the [deployment record](https://api.github.com/repos/juangcarmona/domusmind/deployments/7386198849), [status history](https://api.github.com/repos/juangcarmona/domusmind/deployments/7386198849/statuses), and [linked workflow job](https://github.com/juangcarmona/domusmind/actions/runs/40693736614/job/122834891416). Those links identify old source records only; they do not prove current liveness, present App permission, or connected-user acceptance. The earlier empty LCC deployments sample remains unknown, not not-deployed.

Review is still needed for the declaration path and ownership, project identity meaning, PRE/PRO mapping, explicit negative semantics, sample bounds, receipt-to-project association, and the App registration/connected-user permission handoff. Qualification is also pending: one real successful target receipt, declared tooling, denied/incomplete access, a failed deployment, duplicate/redeployment, wrong ref or target, changed mapping, and stale evidence must be checked through the connected user. #155 may render these states only after a reviewed contract, reader and trust-boundary tests exist. #157 owns deployment frequency and lead-time definitions. No source was read under an active user grant for this proposal refresh, and no deployment, UI, permission, provider or runtime action was performed.
