<!-- pdac-scope: cited -->
# Show verified issue actor and explain workflow permission

Tracking: [Lighthouse Control Center #50](https://github.com/juangcarmona/lighthouse-control-center/issues/50).

After an issue-source response passes the existing repository, issue, actor-ID, data-scope, and current-operation checks, show its non-empty verified GitHub login in the shared workspace identity. Keep the session identity when those checks fail. Explain workflow dispatch denial with the existing Actions write/current dispatch authority requirement, while preserving the distinct issue-write explanation for ordinary comments.

This is a bounded presentation correction within the existing issue context and action capability. It adds no authority, request, policy, session persistence, or product behavior; disabled actions remain disabled and existing explicit confirmation remains required.

<!-- pdac:cite id="UC-OPERATE-ISSUE" digest="sha256:125cec42bb77d281e22920ae2b491eb2f43afe7dfd5f0a700fd289842af11d62" -->
<!-- pdac:cite id="FR-ISSUE-CONTEXT" digest="sha256:05e62d1262c9daf91927b0ef644a56b50f008072b42f55b371451e1bdb809bd7" -->
<!-- pdac:cite id="FR-ISSUE-CONVERSATION" digest="sha256:05c982cb8f3562b90ee02c80ac2685d989304e8e75382df7a01f9dac5bb59db4" -->
<!-- pdac:cite id="BR-GITHUB-SOURCE" digest="sha256:dac2543c33b0372b1f0b20d4055d0e2db850a8c649e80e366e6c252d6a62a0f6" -->
