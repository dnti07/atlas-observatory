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
