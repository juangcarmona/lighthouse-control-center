# Issue context design

<!-- pdac-scope: cited -->

## Context and approach

Extend the current internal sealed query handlers and user-scoped GitHub transport in the Workspace module. A repository must be explicitly configured and its current effective user/App issue-read authority must pass before any issue or evidence read. Optional Actions evidence can fail independently of the issue/conversation.

Use `/workspace/issues/{owner}/{repo}/{number}` and the matching `/api/issues/...` GET. Validate all path components and positive safe numbers. Issue records with a pull_request member are rejected; PR inspection is related evidence, not an issue identity.

Conversation pages are read with an explicit page cursor and a maximum of 100 records per response. Load more retains previous pages and exposes source identity, source update time, observation time, coverage and transient failure separately. Each request has a 35-second total budget and a 2 MiB JSON response bound; each browser issue view retains at most 10 pages / 1,000 comments and 8 MiB of Markdown text. These are hard pagination stops: a view issues at most 10 conversation source requests (at most 20 MiB downloaded at the 2 MiB response cap), never fetches a page twice and disables Load more before issuing any further request once its page/comment/text cap is reached. The server rejects page cursors outside 1–10. If the next independently bounded JSON response exceeds the remaining retained-text allowance, reject that whole page, preserve prior pages, expose its cursor as incomplete and issue no further page request. The final response still counts against the separate 20 MiB/10-request source budget; no oversized page is retained or silently skipped. Expose the last completed cursor, the stop reason and bounded partial coverage with a source inspection link. A user may explicitly reopen/refresh as a new bounded snapshot, but no automatic continuation or discard-and-refetch loop occurs. Reaching either bound never claims completeness; navigating to another issue clears that memory. No automatic drain of later pages occurs. Finite bounds are explicit, never a claim of completeness. A collection changing between reads is identified as a new snapshot instead of silently mixing identities.

## Evidence projection

Consume the adopted Lighthouse wire contract as source evidence; do not implement command eligibility or admission policy. A small tokenless offline Node adapter invokes the installed validateStageEnvelope implementation; the existing Node prerequisite is retained. The .NET module sends only bounded request/envelope JSON over stdin, clears inherited environment credentials/options, enforces a three-second process/output bound and treats an unavailable validator as unknown. There is no gh invocation, network adapter or credential fallback in that process. A stage result requires the exact source report, request/envelope run identity, repository/issue, revision and workflow attempt association. Source claims without available verification stay labelled unverified with readable report content. Completed GitHub execution and blocked stage outcome remain separate fields.

Only exact repository-local source references identify related runs, PRs and checks. Source-supplied links are validated and do not control credential-bearing fetch destinations. Artifact inventory is bounded and must be complete for a claim of absence; expired, oversized, inaccessible, malformed or unsupported artifacts remain explicit. Only exact expected request.json/envelope.json/report Markdown or text members are read. Enforce a 2 MiB compressed download limit while streaming (also reject larger Content-Length or inventory sizes before reading), a 4 MiB total expanded limit, at most 100 members and a 1 MiB selected-member limit before opening any member. Read through a bounded stream, reject traversal/absolute/duplicate selected names and nested archives or non-JSON/text members, and never extract to disk. A rejected/truncated artifact is unavailable with its specific size/type/coverage reason; it never replaces the readable issue or report. At most 10 source reports and 10 related PR/run inventories are inspected per context request; additional evidence is explicitly incomplete. Download credentials never follow an asset redirect. Unsupported contract versions remain unknown, not a guessed lifecycle state.

Reservations and pending human questions are shown only with their source record and observed scope. Labels are source labels; an isolated label does not prove a live lease, identity, result or command authority. Prior refinement/proposal summaries retain source revision and exact run/attempt association; stale evidence is readable and clearly distinguished from current eligibility, which this issue does not decide.

## Browser and security

Render a conservative Markdown subset with DOM text nodes, explicit safe links and inert code/raw HTML; no source HTML, remote images, embedded forms or scripts execute. Preserve the original Markdown in an accessible source disclosure. The issue API does not share a global cache. Its separate evidence request consumes one server-validated conversation page on the current GitHub connection that is usable for 30 seconds. This bounded handoff holds only the most recently read page, checks repository/issue/page/snapshot, connection generation and current connection, and is consumed once; fresh repository and Actions authority is still checked before evidence reads. A missing, expired or replaced reference never refetches the conversation. A standalone evidence request without a displayed-page snapshot reads its own page once. Browser refresh preserves readable context and focus during temporary unavailability; 401/403/409 removes prior data. Identity changes reload source scope. Navigation and paging are GETs and cannot submit work.

Use existing tokens and stylesheet hierarchy, semantic headings, a labelled repository/issue form, visible focus, 44px controls and a single-column phone layout. Keep overview links and direct issue entry consistent.

## Alternatives

Linking to GitHub for all reading fails the accepted in-app context journey. Selecting the newest workflow invents correlation. Adding command policy or SQLite to a read view mixes #48 and the still-proposed ADR-0008. A new framework or generic projection platform is unnecessary; extend the existing adapter/module.

## Verification and Done gate

Exercise ordinary/closed/non-issue targets, multi-page conversations, mutation during pagination, malformed and malicious Markdown, stale/incomplete responses, account/grant loss and concurrent refresh; exact blocked report with successful workflow, mismatched run/revision/attempt, spoofed markers, active reservation and expired/oversized artifact. Use HTTP integration tests plus browser keyboard/phone-width/accessibility cases. A real configured issue and long paginated source conversation must be observed through the connected user; fixtures do not establish that consent. #49 records the owner-confirmed desktop connection and owner-deferred physical-phone rehearsal.

All 11 lifecycle Done dimensions apply: acceptance, completeness, tests, quality checks, security, conformance, docs, product/spec consistency, evidence, independent PR review and stated limits. Run root verification, the host identity lane when its affected paths change, current-head hosted CI, and the independent final audit before integration. Actual source acceptance remains explicit when unavailable.

## Product grounding

<!-- pdac:cite id="UC-OPERATE-ISSUE" digest="sha256:125cec42bb77d281e22920ae2b491eb2f43afe7dfd5f0a700fd289842af11d62" -->

<!-- pdac:cite id="FR-ISSUE-CONTEXT" digest="sha256:05e62d1262c9daf91927b0ef644a56b50f008072b42f55b371451e1bdb809bd7" -->

<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->

<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->

<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

<!-- pdac:cite id="QR-MOBILE-OPERATIONS" digest="sha256:d55451f2a89f02d05bc95ae1b2315023c354118625f4ba05d18bfa756f34d18b" -->

<!-- pdac:cite id="BR-EXPLAINABLE-SIGNALS" digest="sha256:f5ce7e5df63533388f3fb46215c921c1f9eac6d17cdada54dffc32c973e82f7f" -->
