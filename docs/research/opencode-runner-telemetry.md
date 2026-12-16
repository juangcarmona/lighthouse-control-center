# OpenCode and runner telemetry

Inspection date: 2026-11-18. Follow-up: [#263](https://github.com/juangcarmona/lighthouse-control-center/issues/263), within runtime [#57](https://github.com/juangcarmona/lighthouse-control-center/issues/57) and Health [#54](https://github.com/juangcarmona/lighthouse-control-center/issues/54).

## What exists

Lighthouse SDLC 0.29.0 already publishes a metadata-only event contract, cursor reader, usage summary and OTLP HTTP JSON log exporter. It observes runner lifecycle, workflow jobs, execution phases, native OpenCode 2.1 model steps and tools, with CLI fallback and coverage states. Resource samples include cumulative CPU time, memory, process counts, block IO and container-network bytes where available. See the [released telemetry contract](https://github.com/juangcarmona/lighthouse/blob/b8f63b0846bbc3368b429c8b28523b79834c7116/src/packages/sdlc/telemetry.md) and [OpenCode adapter](https://github.com/juangcarmona/lighthouse/blob/b8f63b0846bbc3368b429c8b28523b79834c7116/src/packages/sdlc/src/telemetry-opencode.mjs).

The exporter sends correlated log events; it does not itself install Grafana, Loki, a metrics store or a model tracing SDK. Native usage takes precedence over CLI fallback. Its billed-cost field is deliberately unavailable. Skill activation events are observed, but the sanitized metadata contract does not currently retain a skill name. Their count cannot establish cost attributable to each skill.

The existing #95 telemetry adoption is closed. #159 covers Actions/storage accounting, #156 quality and #179 practices. The first local Grafana chart and Health link are now integrated by [PR #267](https://github.com/juangcarmona/lighthouse-control-center/pull/267), which reuses the OpenCode/Loki work in #263. Its retained PR verification is evidence for that code slice; it is not evidence that the example stack was deployed for a runner or that a real issue/run was followed end to end.

## What was actually inspected

All reads below were metadata-only. No agent database, runner image, telemetry settings, exporter endpoint or application behavior was changed.

| Source | Observation | Limit |
| --- | --- | --- |
| Host OpenCode executable | Version 2.1.0 | Does not identify the engine inside an isolated job |
| Host SQLite, opened with `mode=ro` and `query_only` | `session_v2` and `session_message`; 4,586 sessions and 20,857 messages | A legacy `session`/`message`/`part` query would fail here; no issue/runner binding was established |
| Session rollups | Token buckets exist; every inspected engine-cost value was zero | This is not a provider invoice, proof of completeness or zero spend |
| Assistant content | Stored text and tool records exist | Payloads were not exported; safe counts are a separate extraction from prompts and results |
| Default operator Lighthouse telemetry | 129 health records; 890 retained events dated November 7–8 | One default directory is not the complete runner fleet; old `active` flags are not live health |
| Retained event kinds | Admission, host wait, phases, capability and one source signal | No model-step or resource event exists in this inspected sample |
| Correlation | Repository present on 890 events, issue on 889, runner on none | Cannot produce a per-runner cost chart from this sample |

The host database had no recorded `session.skill.activated` event in the queried event table. That does not prove no skills were used: schema, retention and the actual recording path must be established first. Likewise, available or configured skills are different from activated skills.

OpenCode's [official CLI documentation](https://opencode.ai/docs/cli/) provides `opencode debug paths db` without starting a server or opening the database. The inspected source checkout was anomalyco/opencode commit `60c68d145a14127ce633e26aa5fdfb882a7baa6d`; its [session-message schema](https://github.com/anomalyco/opencode/blob/60c68d145a14127ce633e26aa5fdfb882a7baa6d/packages/schema/src/session-message.ts) describes models, tools, tokens, costs and skills. Source inspection is separate from deployed runner qualification.

## Specific LCC runner inspection

The default directory above was not the runner's configured state. A subsequent read-only container-configuration inspection located its explicit telemetry directory and startup wrapper. No OTLP endpoint is configured there. Reading that directory through the public SDK found 46,582 retained events from November 15–18, including a recent heartbeat, 451 native step starts, 449 finishes, 16,195 resource samples and 1,369 tool completions. The earlier default-directory observation therefore does not establish absence of telemetry on this runner.

The public usage summary reports incomplete coverage: 2,018,704 input tokens, 203,183 output tokens, 69,744 reasoning tokens and 42,113,920 cache-read tokens; cache-write tokens are reported as zero. These are retained observations, not complete lifetime usage. Native and fallback records coexist, so only native steps contribute here. All 449 finished native records have provider `openai` but a missing model identifier. Model-based grouping must remain unavailable; configured model names cannot fill that gap. Billed cost remains unknown.

One contributing source association was checked against GitHub: issue #179, [run 44121129592 / attempt 1](https://github.com/juangcarmona/lighthouse-control-center/actions/runs/44121129592), repository ID 1425429121, head `cc0c111318ebe8c427f6670a824d4d74330078c7`, completed/success. This confirms the linked run identity and outcome, not independent attestation of each host token counter or accepted delivery. Other per-issue samples remain host-reported associations until checked individually.

These retained events can inform the first chart but remain an incomplete, historical host sample. All 449 finished native records in that sample lack the executed-model identifier, so model grouping cannot be inferred from configuration. The upstream OpenCode identity correction ([Lighthouse PR #769](https://github.com/juangcarmona/lighthouse/pull/769)) and Claude producer ([Lighthouse PR #771](https://github.com/juangcarmona/lighthouse/pull/771)) are included in the already-published [source revision `2154ba8f72ef8fbe9352c9d0a11353471829114c`](https://github.com/juangcarmona/lighthouse/commit/2154ba8f72ef8fbe9352c9d0a11353471829114c). This repository still has the Lighthouse CLI 0.13.25 / SDLC 0.29.0 baseline. LCC PR #278 proposes adopting the published CLI 0.15.2 / SDLC 0.34.0 tuple; adoption remains pending the separate retention and permission decisions recorded there. A published fix is not proof of installation or runner adoption, and historical model IDs must not be backfilled from requested configuration. Explicit skill attribution and provider-billed cost remain separate gaps.

## Useful dimensions and measurements

| Question | Primary source | Required qualification |
| --- | --- | --- |
| Usage per issue | Lighthouse repository/issue/run correlation | Numeric repository identity, exact issue/run/attempt; title is mutable display metadata |
| Usage per model | Native executed-step provider/model plus token buckets | Distinguish runtime-reported identity from requested configuration and billing-provider identity |
| Usage per command or action | Stage/action and safe tool events | Tool category is available; shell arguments and output stay excluded |
| Activity per skill | Native activation event, where recorded | Counts only; named attribution needs a safe producer extension and reviewed semantics |
| Runner health | Startup/heartbeat/job identity and resource samples | Fresh producer, supported counters, clock and retention coverage; no inference from registration alone |
| Resource trends | Cgroup samples linked to an execution | Delta cumulative CPU/IO counters; keep memory gauges separate; detect reset and namespace scope |
| Monetary cost | Attributable provider billing or a versioned estimate | Display billed, engine-reported, estimated and unavailable separately |

Deduplicate stable source event IDs and resume by stream/sequence. Choose a single usage grain: never add session rollups to step totals, native usage to fallback usage, or already-included child-session totals to parents. Retries remain separate attempts. Compaction/title calls need explicit coverage rather than silently being included in primary-step totals.

## Next delivery

1. **Integrated code slice:** PR #267 adds the optional local Collector/Grafana/Loki/Prometheus stack, a provisioned usage dashboard and a protected Health link. See the [agent telemetry runbook](../runbooks/agent-telemetry.md), the [provisioned dashboard](../../src/telemetry/grafana/provisioning/dashboards/lighthouse-agent-usage.json) and PR #267's retained verification and review history. This loopback example retains data locally for 14 days; it is not an external authenticated deployment.
2. **Package adoption and real-source qualification are separate:** LCC PR #278 proposes the published CLI/SDLC adoption and remains pending its recorded policy decisions. For any future authorized source run, independently record the producer/harness version actually installed, exact issue/run/attempt, source identity, freshness, coverage and permissions. Do not infer a runner's installed version from a published package, an LCC dependency change or a PR merge; do not assume that changing the LCC pin is a prerequisite for every source read.
3. **Endpoint custody and deployment remain separate:** any remote runner needs an independently operated authenticated TLS endpoint, explicit custody, retention and access decisions. The local example must not be exposed directly. Follow the [runbook's endpoint and configuration limits](../runbooks/agent-telemetry.md); no endpoint or service deployment is established by PR #267.
4. **Attribution and cost remain unknown where unsupported:** named OpenCode skill attribution needs a safe producer field and reviewed semantics. Keep provider-billed cost distinct from runtime-reported cost and versioned estimates; token totals do not prove a provider bill. Missing/expired events, partial export, duplicate replay and uncorrelated sources remain visible rather than being counted as zero.

For Loki, use a small set of bounded source labels. Keep issue titles, run IDs and session IDs as structured metadata, not index labels; see [Grafana's cardinality guidance](https://grafana.com/docs/loki/latest/get-started/labels/cardinality/). OTLP transport does not turn logs into metrics or independently verify their source claims.

FR-EVIDENCE-CORRELATION, FR-RUNTIME-HEALTH, FR-PROJECT-HEALTH and BR-EXPLAINABLE-SIGNALS govern the follow-up. New product semantics require a Product Change; architecture selection follows that boundary. Raw prompts, code, transcripts, tool arguments/results and credentials remain excluded. Observation does not dispatch work or establish delivery acceptance.
