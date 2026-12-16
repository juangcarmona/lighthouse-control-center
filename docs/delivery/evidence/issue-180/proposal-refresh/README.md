# Issue 180 proposal refresh

This evidence accompanies the local recovery branch for PR #183. It refreshes the proposal only; it does not implement deployment collection or UI, grant GitHub App permissions, change ProductShape/ADRs/workflows, or make a deployment claim.

The proposal now distinguishes code support from effective permission: existing readers can check `ContentsRead`, while `DeploymentsRead` is not currently exposed or routed. Public endpoint visibility is not connected-user consent. The declaration path remains absent, the DomusMind receipt remains historical, and an empty deployment sample remains unknown.

The open issue currently has only the `enhancement` label. The old PR is still open and draft on its original head. The evidence records its historical check failure and later successful verify/foundation runs separately. The candidate uses an ordinary merge of current main and must pass exact-head hosted CI before integration.
