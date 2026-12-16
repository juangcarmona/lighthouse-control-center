# Current connected-user engineering-practice read

On 2026-12-16, the Health page in preview runtime `781b8de23b71016bcc73e32838621da30ed7a341` used the explicitly connected GitHub account to read `GET /api/health/juangcarmona/lighthouse-control-center/practices`. The request was initiated by keyboard focus and Enter on **Read engineering practices**. The app returned HTTP 200, `available`, for repository ID `1425429121`, ref `refs/heads/main`, and exact source commit `e4da88aa6f4fbd2f98822e1c0b9970de1689331a`.

The returned catalog and level calculation versions were both `1.0.0`. The assessment contains 14 practices and the UI displays **Unverified**. Only `tests` has an observation (`report-only`, applicable, run `49690181420`, attempt 1); its state is `met`, but it is not certified. The other 13 practices are missing, including required controls for levels 1–3. The four complementary practices are also missing. This is a real source read and UI acceptance sample, not a verified engineering level or a complete quality certification.

The screenshots bind the current connected result to the Health page at 1440×1000 and 390×844, in light and dark mode. The captured page has no horizontal overflow at either width. The keyboard focus returns to the practice-read control after the response. The receipt excludes raw account scope and source report contents; it keeps repository/run identity, states, source times, and a digest.

| View | Capture |
| --- | --- |
| Desktop, light | [health-practices-1440-light.png](screenshots/health-practices-1440-light.png) |
| Desktop, dark | [health-practices-1440-dark.png](screenshots/health-practices-1440-dark.png) |
| Mobile, light | [health-practices-390-light.png](screenshots/health-practices-390-light.png) |
| Mobile, dark | [health-practices-390-dark.png](screenshots/health-practices-390-dark.png) |

See [receipt.json](receipt.json) for the sanitized current-source fields. Issue #179 still requires one repository with verified gates and an actual missing/partial comparison, along with the specified changed-definition, exclusion, retry, wrong-ref, and expired-artifact checks. This single real read does not satisfy those acceptance cases or the issue’s independent final-head review and CI gates.

Independent visual review found a full-page capture artifact in the desktop-light and narrow-dark images: the sticky header/rail is composed partway down the image. The assessment and focused control remain visible; these images do not establish an unobstructed view of every page detail. Their source-result claim remains limited to the separately timed receipt.
