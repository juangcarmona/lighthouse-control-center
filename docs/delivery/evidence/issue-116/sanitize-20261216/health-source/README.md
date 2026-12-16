# Connected-App health acceptance

This receipt records the three read-only health cases accepted through the connected GitHub App on 2026-12-16. The UI run used runtime source revision `781b8de`; the final harness revision is `4b271cf` and contains no production change relative to that runtime. The exact Actions source was `juangcarmona/lighthouse-control-center`, run `49685174058`, attempt `1`, selected explicitly while it was present in the Health screen's bounded run list.

All three browser cases passed against the connected App using GET-only reads, with no replay and no source writes:

- **Actions usage:** available for run `49685174058`, attempt `1`; one of one source jobs was present and duration was 514 seconds. Billing remained unsupported/unknown.
- **Output tokens:** unknown in the UI because the exact telemetry artifact was missing or ambiguous. The API response was unavailable (503); no token count or source revision was inferred.
- **Coverage:** unknown at repository level because no current report with verified repository, commit, run and attempt identity was available. No percentage or selected-run coverage claim was made.

The twelve PNGs capture each case at 1440px and 390px in light and dark themes. `source-evidence.json` is a separately curated, later GET-only API snapshot for the same repository and exact Actions run. Its coverage field reflects the repository's latest state at snapshot time and is intentionally not attributed to the selected Actions run. The browser acceptance itself is recorded above; the JSON is supporting source evidence, not a second browser-test receipt.

Independent visual review found that two Actions full-page captures compose the sticky header partway down the image. Their core Actions result remains readable, but they do not prove an unobstructed view of every detail. Future full-page captures first return to the top; complementary viewport captures belong to their own dated execution receipt.

During diagnosis, browser trust alone proved insufficient for the Node test-runner's API request: the initial request failed before an HTTP response. Supplying the trusted public development CA separately to Node restored the request while browser CA trust remained configured and TLS verification stayed enabled. An earlier selected run had aged out of the screen's bounded recent-run window; the successful run above was explicitly refreshed and selected. Failed-run logs and error contexts remain private and are not included here.
