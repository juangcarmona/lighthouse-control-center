# Lighthouse Control Center identity assets

The maintainer accepted the corrected banner at `084436060f9ac820ad6c278fefc1b1c3fe79e77b` and requested it in the root README and the ArcShape/ProductShape documentation entrypoints. Those three Markdown pages reference the same `readme-banner.png`; the original artwork remains intact. The approved canonical Lighthouse marks and identity surfaces are integrated in the authenticated workspace, sign-in and access-failure pages. Source and responsive review evidence is retained in `docs/delivery/evidence/issue-123/application-identity-integration-2026-12-14/receipt.json`. The repository's GitHub social-preview setting remains an external owner-controlled upload.

The maintainer rejected the first reconstructed banner because it lost the original illustration style. The corrected `bench-banner-edited-v2.png` edits the preserved original using the supplied Loira photograph as a bench-shape reference.

## Provenance and editable sources

- Selected composition: `../socialpreview_1.png`, owner-selected in issue #123, preserved by PR #125 at `ba4228f67deb943bb91cab9cbbe252de3d1ee048`. SHA-256: `65784f3108c66c9121c7a25e8746087ec72712db4a30fc514bdfe440a67e4f26`.
- Canonical marks: [dark-surface source](https://github.com/juangcarmona/lighthouse/blob/e6ea62ab0184f517ab2653d3a91c3a90a1d8b567/assets/lighthouse-icon.svg) and [light-surface source](https://github.com/juangcarmona/lighthouse/blob/e6ea62ab0184f517ab2653d3a91c3a90a1d8b567/assets/lighthouse-icon-light.svg), Juan García Carmona / Lighthouse, revision `e6ea62ab0184f517ab2653d3a91c3a90a1d8b567`. Local files retain upstream bytes; their hashes are asserted in `src/identity/identity.test.mjs`. Reuse follows the maintainer's issue brief; this document grants no new trademark or asset license.
- `bench-banner-edited-v2.png` is the corrected raster edit source. Its image-generation prompt and provenance are in `banner-edit-v2.md`. The original raster remains intact. `bench-banner.svg` is retained only as the rejected first reconstruction; it is no longer an export or preview input. The illustrated coastal lighthouse is scenery, not a substitute application mark.
- `wordmark-dark.svg` / `wordmark-light.svg` embed the complete canonical source as a data URI, preserving geometry and proportions. Export code owns the text composition. System fonts are retained as editable text; font rasterization can differ by platform.
- UI styling consumes installed `@juangcarmona/lighthouse-ui` 0.2.2 and its DESIGN.md/tokens.css unchanged. No package/profile update or alternate color system. Artwork colors use the upstream night/navy/blue palette, with the bench rendered in the same blue illustrated style as the original scene.

## Asset inventory

| Asset | Dimensions | Use |
| --- | --- | --- |
| `lighthouse-icon.svg`, `lighthouse-icon-light.svg` | 128 × 128 viewBox | Canonical application mark sources, theme variants; the dark mark is already used by the workspace shell and generated account/failure pages |
| `wordmark-dark.svg`, `wordmark-light.svg` | 600 × 128 | Mark plus Control Center wordmark |
| `mark-transparent.png`, `mark-light-transparent.png` | 512 × 512 RGBA | Transparent outside canonical rounded tile; tile background retained |
| `favicon.ico` | 16, 32, 48 px | Multi-resolution browser fallback, served through an explicit public route |
| `favicon-16.png`, `favicon-32.png`, `favicon-48.png` | Named pixel sizes | Native-size review and fallback exports |
| `apple-touch-icon.png` | 180 × 180 | Touch icon served through an explicit public route |
| `icon-192.png`, `icon-512.png` | Named pixel sizes | App icon exports, purpose `any`, served by explicit public routes |
| `site.webmanifest` | JSON | Name and icon inventory linked by the app surfaces; no service worker, start URL, scope or standalone display mode is declared |
| `bench-banner-edited-v2.png` | 1774 × 887 | Corrected raster source; original composition edit |
| `readme-banner.png` | 1280 × 640 | README export of the corrected source |
| `bench-banner.svg` | 1280 × 640 | Rejected first reconstruction, retained for history only |
| `social-preview.png` | 1200 × 630 | GitHub social preview, centered cover crop |

The 2:1 and 1200:630 crops retain the name, left lighthouse, boats and bench. The centered social crop removes about 2.38% of the raster source width from each horizontal edge. No arbitrary square or ultrawide crop is promised. Review small favicon samples at native size; automated dimension checks do not establish recognizable detail.

## Existing surfaces and activation boundary

| Existing surface | Source location | Current integration |
| --- | --- | --- |
| Documentation banners | Root, `docs/architecture/` and `docs/product/` READMEs | Approved `readme-banner.png` is referenced; original retained |
| GitHub social preview | Repository setting, not controlled by tracked source | Maintainer uploads accepted `social-preview.png`; no setting changed here |
| Workspace shell | `src/web/public/workspace-ui.js` and `lighthouse.svg`; static overview and authenticated account view | Canonical mark, ICO/touch exports and manifest are linked; shell layout is unchanged |
| Historical Node host | `src/web/server.mjs` explicit route map | Exact routes serve ICO, touch icon, app icons and manifest from the existing exports |
| Supported authenticated host | `WorkspaceModule.cs` explicit asset routes and `SoFa.Web.csproj` publish content | Exact routes include ICO, touch icon, app icons and manifest; no generic static route |
| Sign-in and access-failure pages | `WorkspaceModule.Html()` and `Identity/OwnerIdentity.cs` | Reuse canonical SVG/ICO marks, touch export and manifest without changing authentication behavior |
| Token delivery | `src/SoFa.Web/SoFa.Web.csproj` and host `/tokens.css` | Existing installed package; no edit required |
| App icons and manifest | `site.webmanifest`, `icon-192.png`, `icon-512.png` | Linked from the workspace and served as explicit public identity assets; this does not establish app installation or deployment |
| Legacy artwork | Other files under `assets/` | All preserved; no local candidate selected by filename |

Repository/package/namespace renaming, generated Lighthouse/ProductShape/ArcShape projections and the GitHub social-preview setting are outside this asset integration. The app links the existing manifest and serves its declared icons, without service-worker or standalone-app behavior. Original artwork and exported identity bytes remain unchanged. Review the dated receipt for the exact accepted visual scope and its limits.

## Reproduce and review

From repository root after `npm ci --ignore-scripts`:

```sh
npx playwright install chromium
node src/identity/export.mjs
node --test src/identity/identity.test.mjs
node src/identity/check-browser.mjs /output/evidence/identity
node src/identity/preview.mjs
```

Open the printed loopback URL for the review board and `/shell` for the shell fixture. Stop the local preview with Ctrl+C. The renderer binds only loopback on an allocated port, reads an explicit asset map, and uses fixed fictitious observations. It never contacts GitHub or an identity provider. The export/check commands start and stop their own preview servers and browser workers. In the harness, run each through its managed-command wrapper.

The earlier `docs/delivery/evidence/issue-123/candidate-v2/identity-browser.json` is a historical pre-acceptance receipt. Its pending status is superseded for the banner by the explicit owner decision recorded above; it does not describe current banner acceptance.

## Remaining application identity acceptance

The accepted banner and canonical identity exports are integrated; browser/touch/app icon routing and manifest linking use those existing exports. The GitHub social-preview setting still requires an owner upload and verification. This source change makes no external publication claim.
