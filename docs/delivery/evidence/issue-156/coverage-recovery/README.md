# Issue 156 coverage recovery

This receipt records the isolated candidate built from main `f79343aaee6643eebc16835cb4780e484a46c046`. It preserves the prior checkout and its dirty state, records the exact 23-file feature snapshot and excluded inherited policy files, and distinguishes focused local checks from the historical failed full verification.

The producer boundary checks the authenticated repository Actions run and its `workflow_run` artifact identity. Push and `workflow_dispatch` reports can be presented only when run, attempt, repository, source commit, and branch ref match. Pull request reports remain unknown because the synthetic tested merge commit cannot currently be independently correlated with the run. The report remains informational and does not gate CI.

The four screenshots are fixture-only views captured at 1440 and 390 pixels in light and dark themes. They do not represent connected-account acceptance. The focused local phases listed in verification.json passed; there is no full local verification pass for this final snapshot. Hosted exact-head CI must pass before integration.
