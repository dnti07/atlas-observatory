# Development record · Volume II

## 18 December 2026 · Version 2.0

- Reprocessed the original dated source files in pipelines/ingest.py. Every prior array matched the 1990–2025 suffix of the extended series. Added 48,849 historical readings and verified the total of 148,238. Earlier coverage varies.
- Updated apps/api, migrations/002_long_history.sql and Compose initialization. Added a clean-volume Compose smoke test to research CI.
- Added app/chronicle.ts and Worlds.tsx for five environments, 29 historical readings, five experiments and linked source references. Changes to Globe, Trend, layout, page and styles add keyboard rotation, playback, change calculations, dark and light editorial themes, and a share preview.
- Added a geography audit and public JSON profiles to prepare.cjs. 214 of 217 economies match map geometries. CHI, GIB and TUV remain available through the menu. Unmatched boundary features receive no invented data.
- Tests cover five numerical models, archive references, 1960 offsets, country selection, keyboard controls, exports, playback, comparisons and mobile widths. Browser CI targets Chromium, WebKit and Firefox. Check the commit’s workflow results for execution status.
- No known blocking defect in the local Chromium release. Remaining external work includes independent historical review, physical device and screen-reader evaluation and optional managed API hosting. Next review should check individual historical sources and record corrections in Issues.

## Connected World 1.0

## 18 December 2026

| Change | Files | Verification |
| --- | --- | --- |
| Release boundaries and source strategy | docs/architecture.md | Static export served at repository prefix |
| WDI extract | pipelines/ingest.py, apps/web/public/data | All 16 metadata licences, 99,389 observations, file hashes, duplicate and null checks |
| Globe and profiles | apps/web/app/Globe.tsx, page.tsx, prepare.cjs | Map selection, zoom and profile navigation at 390 and 1440 CSS pixels in Chromium. Public India profile opened on Pages |
| Comparison and stories | Trend.tsx, stories.ts, Source.tsx, core.ts, style.css | Annual gaps, CSV, three-place comparison, five source-linked readings and editorial landmark regression tests |
| Research mirror | apps/api, docker-compose.yml, tests/test_release.py | File mode pytest, SQL migration in PGlite, PostgreSQL import and spatial test in GitHub Actions |
| Delivery | .github/workflows, apps/web/*.ts, README and docs | Three Vitest cases, three Playwright cases including automated axe checks and decoded resource budget, npm audit, five local pytest cases |

## First-edition limitations at launch

- The globe is a spherical orthographic projection rendered with D3 and Canvas. It uses simplified boundaries. Small territories may require the menu. Next action is to audit unmatched map IDs and document exceptions.
- Only the web experience is publicly hosted. Research API hosting is optional. The CI service uses PostGIS and validates Compose configuration. A full Docker Compose startup was not exercised locally.
- Browser checks cover Chromium desktop and mobile viewports. Test real touch hardware, Safari, Firefox and screen readers before claiming broader accessibility coverage.
- Five editorial readings use AI-assisted analysis. Independent subject review remains welcome. Run the snapshot review before extending the 2025 cutoff.

## Public roadmap

Track concrete tasks in [Issues](https://github.com/dnti07/atlas-observatory/issues). First improve geography coverage, accessibility and upstream revision reports. Then extend Earth, Infrastructure and Humanity through carefully licensed datasets. Intelligence and Discovery will need separately sourced computing and scientific timelines. No dates are committed.

### Release verification

The [Volume II browser run](https://github.com/dnti07/atlas-observatory/actions/runs/50258677440) passed 15 cases across Chromium, Firefox and WebKit. An additional local check scanned both themes and touch emulation covered all three menu-only economies. Comparing every static JSON endpoint with the internal snapshot reproduced the full non-null count. The first Compose test raced API startup. Compose now polls a real annual series before the geospatial check. Backend and prose-only pushes skip redundant Pages builds. Use workflow dispatch to exercise a Pages workflow change alone.

[The clean-volume rerun](https://github.com/dnti07/atlas-observatory/actions/runs/50259300583) passed the Compose import, API health check and radius query. Added a sequential reader to the full archive and each world, with a labelled slider and direct links to sources. The slider steps through entries, not proportional time. The browser test now checks keyboard navigation to the last entry and singular search results.

### 18 December 2026 · Faith, ink and empire

- Added the reading room in Century.tsx, Gallery.tsx and folios.ts. Stable IDs 29–46 join the existing chronology. The gallery supports touch, keyboard navigation, fit and magnification. Globe.tsx and style.css add projected route highlights, decorative engravings and motion preferences.
- Refresh with Python 3.11+ and curl from the repository root using `python pipelines/historical.py`. Review the public/historical.json diff against the linked table before release. Extraction checks headings, row length, benchmark count and published extrema. A changed upstream layout requires a parser review.
- Local production build passed with the Pages path, seven Vitest checks and six Chromium scenarios including the resource budget and automated accessibility checks. Reviewed screenshots at 390 and 1440 pixels. See GitHub Actions for cross-browser and database results.
- The images use museum web derivatives. Zoom enlarges the available pixels. Records with broad dates can overlap adjacent centuries. External catalogues may limit automated requests. The next editorial check is a specialist review of transliteration and date ranges, followed by a physical-device screen reader pass.

## Motion and performance

18 December 2026 · added the time-lapse view, five illustrated models, a single-pass artwork tour and camera easing. Changed the rendering path in Globe.tsx and globeDraw.ts, asset loading in resources.ts and page.tsx, and playback in MotionControl.tsx, Trend.tsx, Gallery.tsx and Worlds.tsx. MotionMap.tsx, Illustration.tsx and their styles contain the new figures. prepare.cjs and dot-map.cjs generate the two new geographic assets.

Measurements compare the [previous release](https://github.com/dnti07/atlas-observatory/commit/d9e4d4f8b03ffb64528b5a8e40b879ab1317016c) and this build on the same machine. Each route used a fresh Chromium context at 1440 × 900. Values are decoded resource bytes at network idle, excluding the HTML document. Compression, browser caches, device speed and viewport height affect real visits. A taller screen can trigger the manuscript preview earlier.

| Route | Before | After |
| --- | ---: | ---: |
| Home | 2,002,048 | 1,740,903 |
| Lifespan story | 2,917,857 | 899,003 |
| Compare | 2,917,857 | 871,368 |
| Explore | 3,677,357 | 1,757,409 |
| Reading room | 1,730,342 | 1,581,500 |
| Motion | New | 923,235 |

Initial homepage JavaScript grew from 558,446 to 572,259 decoded bytes. The homepage resource gate is now 2.3 MB, down from 4 MB. A separate 1.15 MB story gate catches unwanted indicator, map or gallery loads. In a synthetic 45-interval pointer drag, the median animation frame interval changed from 117 to 17 ms and the 95th percentile from 133 to 33 ms. These are diagnostic measurements from one environment. The test measures animation callbacks, not display hardware.

To reproduce, serve the production export as described in [operations](operations.md), then run `node measure.mjs` from apps/web. Set TEST_URL to the local root including its trailing slash if needed. Use the same script for both builds and compare the existing routes only.

Local checks passed for nine unit tests and nine Chromium scenarios, including automated accessibility checks, size gates, missing reports, a time-lapse handoff to Explore, animation preferences and gallery pause. Additional browser checks covered widths from 320 to 1440 pixels, map hit tests, actual slideshow advancement and model resets. CI runs Firefox and WebKit plus the database and container checks. The remaining performance check is a physical low-memory phone under sustained use, especially during repeated zoom and drag gestures.

## 19 December 2026 · Visual studies

- Expanded pipelines/ingest.py and apps/web/public/data from 16 to 32 licensed WDI series in the 18 December UTC extract. Preserved the first 16 files and their hashes. Added 130,012 observations on age, economic output, forests, energy, clean cooking, water, sanitation, immunisation, aviation, publications, emissions, internet certificates and spending. The release contains 278,250 non-null observations.
- Updated apps/api/store.py for safe same-date additions. tests/test_release.py checks the prior manifest, duplicate imports, age shares, the display advisory and each new story's figures. Existing SQL tables support the new indicators.
- Added Relationships, Rankings and Age structure in Visuals.tsx, Plots.tsx, analysis.ts and visuals.css. Added Sparkline.tsx to the country profile. Extended MotionMap.tsx to 15 layers. Four field notes in stories.ts link to visual analysis. Gallery.tsx, page.tsx and style.css add the illustrations and navigation. Source.tsx and quality.ts identify the R&D advisory. Trend.tsx and Visuals.tsx give keyboard users access to scrolling tables.
- The manifest digest in next.config.mjs and core.ts versions cached data requests. measure.mjs covers the new routes. The screenshot in the README is outside the website bundle. No runtime dependencies were added.
- Verification covers 14 Vitest cases in core.test.ts and nine Python tests. atlas.spec.ts exercises 13 browser scenarios including axis changes, ranking exclusions, playback, mobile keyboard access, automatic axe checks and route budgets. The generated profiles matched all 460,416 source cells across 218 files, including 182,166 gaps. A separate layout sweep covered seven widths from 320 to 1440 pixels. See the commit's Actions runs for the browser matrix and PostGIS checks.

### Resource use

Local Chromium at 1440 × 900, measured on a new browser page for each route with the procedure above. These counts describe decoded resources, excluding HTML. The comparison is with the preceding time-lapse release. The extra 37,373 bytes on Home include the larger manifest. The new chart module loads only when requested.

| Route | Decoded bytes | Indicator files | Country profiles |
| --- | ---: | ---: | ---: |
| Home | 1,778,276 | 1 | 0 |
| Lifespan story | 936,376 | 1 | 0 |
| Time lapse | 960,642 | 1 | 0 |
| Relationships | 1,168,531 | 2 | 0 |
| Rankings | 924,171 | 1 | 0 |
| Age structure | 893,299 | 0 | 2 |
| Country explorer | 1,813,402 | 1 | 1 |

### Open checks

The 24 R&D shares above 100% remain unresolved. Check the next WDI download against the archived series for Venezuela and World for 2005–2016 before changing the display rule. Continue physical-device and screen-reader evaluation, particularly selection in dense groups of dots. The place menu and the table offer alternatives to pointing. The Python test client also reports an upstream deprecation warning for httpx. Recheck client compatibility during the next dependency update.

### Theme accessibility follow-up

The [initial browser run](https://github.com/dnti07/atlas-observatory/actions/runs/50388312618) detected a short contrast loss when changing themes. The foreground and background crossed in brightness as they faded. Reproduced the transition locally at a minimum sampled contrast of 1.43 to 1. Updated style.css so both colours change immediately while the chart geometry and interaction effects retain their motion. The light theme now measured 6.5 to 1 for the affected tab. atlas.spec.ts samples 48 frames across three switches in addition to the axe scan. All three visual studies passed the targeted Chromium rerun. The table above reflects the corrected build.

## 19 December 2026 · Then & Now

- Added Change.tsx, change.ts and change.css. The page links comparisons from profiles, the studio, the data library and field notes. A share link stores the source code, years and ordered place codes in the URL fragment. A CSV includes every chosen year with reported, missing or flagged status. SVG files retain source credits, units and the calculation period.
- Added the founder’s report, example chart, About note and README links. Updated core.test.ts, atlas.spec.ts and measure.mjs. The view loads one indicator file on demand and introduces no runtime package.
- Local production export passed 17 unit cases and 15 Chromium scenarios including reload, invalid links, missing data, keyboard controls, playback, export parsing and automated accessibility checks. Layout checked between 320 and 1440 pixels. The release workflows cover the other browser engines and research service.
- Share links point to the current deployment. Archive the downloaded files with the Git revision for fixed results. Next checks include physical touch devices and an independent accessibility review of the new controls.

## 20 December 2026 · Connected World III

- Frontispiece, Globe, globeDraw, page, layout and edition.css update the globe, mobile navigation, theme and motion. Finder and searchIndex support keyboard search across places, measures, experiments, stories and historical entries.
- Portraits, portrait, engrave and portraits.css implement the print room. The three small images in public/prints are reduced exports of the real prints in the README. The print code loads on demand. No runtime package was added.
- core.test.ts and atlas.spec.ts now cover fixed thresholds, archive search, data status, link restoration, theme contrast, country handoff and downloaded PNG dimensions. All 21 unit checks and 18 local Chromium scenarios passed. The first mobile pass exposed a decorative overflow and a second hidden dialog that confused gallery selection. Clipping the bezel and mounting search on demand fixed both.
- Local production checks at 1,440 × 900 measured 1,884,777 decoded resource bytes on Home, including one indicator series, versus 1,782,271 before this edition. The 45 synthetic drag intervals had a median and 95th percentile of 33 ms in both runs. These numbers describe a single headless environment. They do not predict frame rates on phones.
- Keep the data advisory in place. Next, test the print download in mobile Safari on physical hardware and repeat an assisted reading of the source disclosures. The PNG contains flattened text. Use the web page for accessible readings.
