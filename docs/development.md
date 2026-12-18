# Development record · Connected World 1.0

## 18 December 2026

| Change | Files | Verification |
| --- | --- | --- |
| Release boundaries and source strategy | docs/architecture.md | Static export served at repository prefix |
| WDI extract | pipelines/ingest.py, apps/web/public/data | All 16 metadata licences, 99,389 observations, file hashes, duplicate and null checks |
| Globe and profiles | apps/web/app/Globe.tsx, page.tsx, prepare.cjs | Map selection, zoom and profile navigation at 390 and 1440 CSS pixels in Chromium. Public India profile opened on Pages |
| Comparison and stories | Trend.tsx, stories.ts, Source.tsx, core.ts, style.css | Annual gaps, CSV, three-place comparison, five source-linked readings and editorial landmark regression tests |
| Research mirror | apps/api, docker-compose.yml, tests/test_release.py | File mode pytest, SQL migration in PGlite, PostgreSQL import and spatial test in GitHub Actions |
| Delivery | .github/workflows, apps/web/*.ts, README and docs | Three Vitest cases, three Playwright cases including automated axe checks and decoded resource budget, npm audit, five local pytest cases |

## Known limitations and next work

- The globe is a spherical orthographic projection rendered with D3 and Canvas. It uses simplified boundaries. Small territories may require the menu. Next action is to audit unmatched map IDs and document exceptions.
- Only the web experience is publicly hosted. Research API hosting is optional. The CI service uses PostGIS and validates Compose configuration. A full Docker Compose startup was not exercised locally.
- Browser checks cover Chromium desktop and mobile viewports. Test real touch hardware, Safari, Firefox and screen readers before claiming broader accessibility coverage.
- Five editorial readings use AI-assisted analysis. Independent subject review remains welcome. Run the snapshot review before extending the 2025 cutoff.

## Public roadmap

Track concrete tasks in [Issues](https://github.com/dnti07/atlas-observatory/issues). First improve geography coverage, accessibility and upstream revision reports. Then extend Earth, Infrastructure and Humanity through carefully licensed datasets. Intelligence and Discovery will need separately sourced computing and scientific timelines. No dates are committed.
