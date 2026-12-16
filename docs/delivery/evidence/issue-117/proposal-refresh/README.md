# Issue 117 proposal refresh

This local recovery refreshes the five-file OpenSpec proposal carried by PR #144. It does not implement a provider adapter or API, change ADR-0010, invoke local or cloud providers, alter product intent, or change issue/PR labels.

The current `main` already contains bounded local host and GitHub runner readers merged through PR #100. Issue #57 is still open and its real-source acceptance remains pending. The proposal therefore requires acceptance and a preservation map before any adapter work. It distinguishes provider, pool, host, runner, agent runtime and model provider; names, labels, registrations and a reader's `available` result do not establish relationships, workload/provider health or free capacity.

ADR-0010 remains Proposed. Issue #117 is OPEN with `enhancement` and `propose`; it has no current `future` label. The failed native proposal run 42587007894 remains failed; this operator refresh and its local checks do not claim native success. PR #144 remains DRAFT and OPEN on its original head. Only root may publish.

Exact current source hashes, historic refs, product citation sources, check commands/results and proposal limitations are recorded in `verification.json`. The full runtime/provider checks and real source acceptance remain pending implementation and owner review.
