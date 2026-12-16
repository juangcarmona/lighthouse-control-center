# Current connected-user runtime observation

This receipt records bounded read-only source observations in preview runtime `781b8de23b71016bcc73e32838621da30ed7a341` on 2026-12-16. The owner session was freshly authenticated and the connected GitHub identity was verified as `juangcarmona` (numeric user ID in the receipt). The receipt hashes the account data scope rather than storing it.

`GET /api/runtime/host` reported four configured registrations and three configured checkouts, but marked selected coverage incomplete. The observed adoption set includes three repositories: the Lighthouse Control Center and Lighthouse values could not be verified within supported local metadata/storage bounds, while ScoreMap was partial. No process health, capacity, or runtime-operation claim follows from registration or commit metadata.

The connected account exposed five configured repositories, each with a separate bounded `GET /api/runtime/{owner}/{repository}` read. Those direct reads returned available, complete first-page inventories. Runner IDs and names are repository-scoped. The browser UI was then read again at a later time; its independent result counts differ in places from the earlier API sample. GitHub observations are not atomic, so the two samples are retained as separately timed evidence rather than combined into a single snapshot. The UI explicitly identifies unknown physical locations and keeps the host and GitHub sources separate.

The browser captures show the runtime page at 1440×1000 and 390×844 in light and dark mode. Horizontal overflow was zero at both widths.

| View | Capture |
| --- | --- |
| Desktop, light | [runtime-1440-light.png](screenshots/runtime-1440-light.png) |
| Desktop, dark | [runtime-1440-dark.png](screenshots/runtime-1440-dark.png) |
| Mobile, light | [runtime-390-light.png](screenshots/runtime-390-light.png) |
| Mobile, dark | [runtime-390-dark.png](screenshots/runtime-390-dark.png) |

See [receipt.json](receipt.json) for sanitized source observations. This qualifies a current read-only observation, not overall issue completion: host coverage is explicitly incomplete, two committed-adoption checks remain unknown, and current-head full verification plus the configured independent final-head review are still outstanding. Preserve those boundaries when evaluating the accepted runtime slice; do not infer installed versions, execution, or available capacity.

The receipt records local registration repository scopes as `registrationRepositories`; they are distinct from configured aliases and are not provider or physical-host identities. The earlier label `registrationAliases` was corrected after comparison with the saved source snapshot. No new source observation or inferred identity is introduced by this correction.
