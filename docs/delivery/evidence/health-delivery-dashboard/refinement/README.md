# Health data representation refinement

This increment follows the owner's request for several rounds improving graphs and data representation. It extends the existing dashboard on PR #276 without changing collector contracts, metric definitions, permissions or execution ownership.

## Three review rounds

1. Daily exploration: the local **Daily measure** selector reuses retained event, issue-creation and closure counts. Both months keep the same calendar positions and scale. The remainder outside the retained window is shaded and labelled, with no synthetic zeros or source links. Pointer and keyboard inspection expose exact day counts.
2. Elapsed-state comparison: one aligned table compares both months for human reservation, agent reservation, review/information, PR wait and unattributed time. Direct numeric hour labels, month headers, baseline outlines and comparison fills accompany the shared zero-based scale. Scope and incomplete-journey counts remain explicit.
3. Readability and narrow use: calendar ticks no longer crowd the final observed day; large counts have sufficient axis space. A native disclosure exposes daily exact values and source links. Narrow controls follow their keyboard order and the read action spans the toolbar. Touch day targets remain at least 44px in the chart's own scrolling container.

The first two rounds passed 21 affected browser tests each. The final round passed 22 after its large-count regression detected and corrected a clipped axis label. The final full-browser run also covers the new scenarios. The independent reviewer inspected all twelve final viewport/full-content/wait comparisons and found no engineering or visual blocker. The exact-head binding belongs to the PR receipt.

## Reference and scope

Health's [chart implementation](https://github.com/PlainConceptsPlatform/project-health/blob/1a524a9e7532eacc40da8c80f7a5d2c07017d8d7/web/src/shared/ui/charts.tsx) supplies the direct-label and horizontal-comparison reference. Its [Roadmap view](https://github.com/PlainConceptsPlatform/project-health/blob/1a524a9e7532eacc40da8c80f7a5d2c07017d8d7/web/src/views/project/roadmap.tsx) keeps time in states separate from agent execution time. These source files were inspected at the pinned revision already available locally; [current public Health documentation](https://platform.plainconcepts.dev/docs/health) was also read. No external skill, palette, score, threshold or source definition was installed or copied.

The exact Pulse repository/URL remains unidentified after public GitHub and web searches. The owner was asked for that reference; no Pulse-specific parity claim is made. Lighthouse's canonical design contract still owns the visual system.

| View | Light | Dark |
| --- | --- | --- |
| Desktop viewport | [1440](viewport-1440-light.png) | [1440](viewport-1440-dark.png) |
| Narrow viewport | [390](viewport-390-light.png) | [390](viewport-390-dark.png) |
| Full desktop | [1440](comparison-1440-light.png) | [1440](comparison-1440-dark.png) |
| Full narrow | [390](comparison-390-light.png) | [390](comparison-390-dark.png) |
| Paired waits, desktop | [1440](waits-1440-light.png) | [1440](waits-1440-dark.png) |
| Paired waits, narrow | [390](waits-390-light.png) | [390](waits-390-dark.png) |

Before captures render admitted commit `fdd8c1c` with identical demonstration inputs. Every candidate capture runs the actual product assets against the labelled browser fixture. Four layout receipts retain appearance, actual typography, shell dimensions and page overflow. The visual tests found zero Axe violations, no page overflow and no clipped or overlapping chart labels at the required sizes.

## Checks and boundaries

[Checks](checks.json), [source binding](source-binding.json), [verification evidence](verification-evidence.json) and [ProductShape validation](provider-verification.json) retain the scope and outcomes. The first `npm run verify` attempt passed all stages before .NET, then stopped on an internal CLR error during the build. With unchanged source and `DOTNET_PROCESSOR_COUNT=4`, the remaining .NET and full-browser gates passed sequentially. This is resumed verification, not a claim that the first command exited zero. Existing product-validation and historical-citation warnings remain identified in the receipt. The host command wrapper is unavailable; direct host logs and exit statuses were retained instead.

Impeccable context, Operate/polish guidance, the craft floor, one manual detector pass and actual rendered review were used. The detector reported no findings; hooks remain intentionally disabled. Lighthouse's code/architecture, Plain English/Humanizer and Taste fallback reviews were applied within their scope; the retired toolkit was not loaded.

Product verification cites canonical `FR-PROJECT-HEALTH` at the recorded digest. This browser-only increment performs no domain lifecycle transition; there is no canonical structured behaviour dedicated to this presentation, so requirement-level evidence remains explicit. The architecture stays in the existing browser/source-query/reporting split. Accepted product artifacts and managed design files were not edited.

These are retained observations, not proof of all repository work. Reservations are elapsed labelled intervals, not active effort or implementation authorship. Closure events and observed PR merges are separate from accepted delivery/deployment. Different exposure, stale snapshots, unavailable periods and censored means retain their warnings. New series selection does not add source reads or retain issue payloads. Connected-owner acceptance, merge and production remain separate from fixture proof and private development activation.
