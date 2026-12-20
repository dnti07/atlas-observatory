# ADR 001 · Connected World

Release question — How is the world connected, and what systems support modern civilisation?

A visitor must be able to select an economy from a spherical map or keyboard list, inspect an annual observation, compare the same measure across economies, trace it to its producer and export it. Nine guided readings use exactly the same data and controls. No login, analytics, runtime API keys or interpolation. Future worlds and live telemetry are outside this release.

Publish one versioned, validated WDI extract with a Next static export. GitHub Pages can serve the complete experience during upstream outages. D3 spherical rotation and clipping provide geographic picking without a GPU dependency. SVG keeps historical marks inspectable. The optional FastAPI research service reads the same snapshot, with PostGIS for persisted spatial queries. No second client datastore, tile server or paid account required.

Acceptance gates include null/zero distinction, source IDs and coverage, identical comparison years, mobile navigation, browser interaction, keyboard alternatives and source downloads. Revisions require a new manifest and review of the narratives. Never refresh during page load.

## ADR 002 · Long history and public data

Use one 1960–2025 annual grid. A new SQL constraint admits earlier years. A build step transposes those series into 218 date-keyed JSON profiles at /api/v2/. The browser requests the selected indicator and, in Explore, one annual profile. See ADR 003 for caching and rendering. Raw arrays are an internal storage format. Read startYear before indexing or prefer the named-year API.

Keep historical interpretation separate from annual statistics. Each archive entry stores a date label, one world, editorial prose, a source and a related entry. The order defines shareable event URLs, so retain the existing positions when extending this edition. Unit tests check referential integrity. Five teaching models use local arithmetic and never write to the WDI store.

The independent FastAPI mirror remains optional for bounded year queries and spatial searches. GitHub Pages serves the complete public experience without a persistent process. Indexes are generated locally during the build. There are no database credentials in the client.

## ADR 003 · Motion and map detail

We need to maintain geographic picking accuracy while rotating a globe on a limited rendering budget. During drag, zoom and camera travel, draw the Natural Earth 1:110 million geometry to a 600-pixel canvas. On settlement restore the 1:50 million geometry and 1,050-pixel canvas. Hit testing always uses the latter geometry. A spherical bounding box rejects obvious misses before polygon containment. Hover paints a separate SVG shape so crossing a border does not rebuild the whole globe. The preview is optional. A missing preview falls back to the full geometry.

The flat map uses the Natural Earth I projection. During the build, dot-map.cjs scans the projected 1:50 million polygons at 220 by 112 cell centres. The even–odd rule preserves holes. Shared pixels go to the first matching feature. The build emits 6,305 occupied cells, including unmatched land, in api/v2/dots.json. Of the 217 economies, 155 have at least one cell. The selector covers all 217. A pin marks a cell near the mean projected position of the territory's dots. It does not locate a capital. Dot counts have no demographic meaning. Annual values retain their source precision with a common colour scale from 0 to 100 percent. Missing values and unassigned land are grey. A short colour transition is purely visual.

The release uses SVG, Canvas and CSS with the existing D3 stack. There are no additional runtime packages. The map and model illustrations are separate chunks. Resource reads are shared by immutable release path for the life of the tab, with failed requests evicted. The indicator and profile hooks invalidate the previous view immediately on a key change. The homepage defers artwork until the preview reaches the viewport.

Playback is opt-in. Hiding the tab or pressing the header pause control stops running players. Reduced motion removes decorative movement and smooth camera shifts. Manual playback and direct slider input remain available. The stored motion preference contains no personal identifiers.

## ADR 004 · Visual studies and integrity

The shared catalogue now covers 32 indicators. The ingest pipeline appends to the established order so the first 16 numeric IDs remain stable. An earlier or reordered manifest cannot replace a same-day database release. The site uses the manifest digest as a cache key for indicator and profile requests. A new deployment can therefore distinguish its catalogue from the old one even when the retrieval date is unchanged.

Visuals.tsx loads on demand. Relationships reads two indicator files, Rankings reads one, and Age structure reads two country profiles. Sparkline.tsx reuses the selected country's annual profile. No new runtime dependency or external chart service is required.

- Relationships pairs by economy and year. The domain covers the intersection of series publication windows and stays fixed as the slider moves. GDP per person can use a base-ten logarithmic axis. No extrapolation or interpolation fills a missing observation. The highlighted trail breaks at gaps.
- Rankings uses unrounded values, excludes World and assigns competition ranks. The economy code resolves the order of tied rows at the ten-row cutoff. The full table includes the remaining economies and shows gaps. The scale uses the maximum across years within the chosen region.
- Age structure divides the complete circle by the sum of the three published shares to absorb rounding. Labels show the underlying shares. Missing groups suppress the arcs. Tests verify all 14,388 triplets within 0.001 percentage points of 100.
- Annual data is always the analytical unit. Transitions connect displayed frames only. Region labels follow the current World Bank directory throughout the series. A changing set of reporting economies can change a rank.
- quality.ts masks the 24 flagged observations in GB.XPD.RSDV.GD.ZS for VEN and WLD during 2005–2016. It leaves raw files, API values and CSV exports unchanged. The release test enumerates every observation above 100 in the source and checks the precise set. A refresh that changes this set requires a new review of the rule, editorial copy and tests.

## ADR 005 · Reproducible comparisons

The Then & Now route uses source codes and calendar years in the URL fragment. A selection accepts one to four unique catalogue codes and two ordered dates within the indicator’s publication window. A malformed link opens a recovery action. Edits replace the current history entry so changing a selection does not fill browser history. No server-side storage or account is needed.

The display and export paths share a single data transformation. Endpoint subtraction uses source precision. Percentages produce differences in percentage points. The renderer fixes the scale across all selected observations, breaks lines at gaps and preserves isolated points. Playback changes the visible year while export always covers the full selected period. The annual comparison CSV includes a status per year and writes the derived change only on each final row. Original source downloads remain unmodified.

## ADR 006 · Printable country portraits and a fixed opening scale

The print room uses an economy file that already contains 32 series. Loading this route requests the directory, geography and one economy file. A print groups four measures. The selection is a validated URL fragment, so it works with the static export and requires no account or server-side image service. The canvas holds a reusable map layer for the selected place and paper. A year change redraws only the text and histories over it. The accessible HTML exposes the same readings, units, definitions, limits and links.

The mark on the globe denotes a capital where the source provides coordinates. Countries with an outline but no capital point use the shape centroid. Without either location the print explicitly says that no locator is available. A present-day outline cannot reconstruct territorial changes. A static print records indicator codes, WDI licence and retrieval date. Links follow the deployed snapshot.

A year slider on the opening globe needs a stable key. Four population shares use fixed 20-point intervals, with a value on a boundary assigned to the upper category. The explorer retains its relative bands for other units. The World aggregate can be inspected separately and is excluded from the explorer's threshold calculation.
