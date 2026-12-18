# ADR 001 · Connected World

Release question — How is the world connected, and what systems support modern civilisation?

A visitor must be able to select an economy from a spherical map or keyboard list, inspect an annual observation, compare the same measure across economies, trace it to its producer and export it. Five guided readings use exactly the same data and controls. No login, analytics, runtime API keys or interpolation. Future worlds and live telemetry are outside this release.

Publish one versioned, validated WDI extract with a Next static export. GitHub Pages can serve the complete experience during upstream outages. D3 spherical rotation and clipping provide geographic picking without a GPU dependency. SVG keeps historical marks inspectable. The optional FastAPI research service reads the same snapshot, with PostGIS for persisted spatial queries. No second client datastore, tile server or paid account required.

Acceptance gates include null/zero distinction, source IDs and coverage, identical comparison years, mobile navigation, browser interaction, keyboard alternatives and source downloads. Revisions require a new manifest and review of the five narratives. Never refresh during page load.

## ADR 002 · Long history and public data

Use one 1960–2025 annual grid. A new SQL constraint admits earlier years. A build step transposes those series into 218 date-keyed JSON profiles at /api/v2/. The browser requests the selected indicator and, in Explore, one annual profile. See ADR 003 for caching and rendering. Raw arrays are an internal storage format. Read startYear before indexing or prefer the named-year API.

Keep historical interpretation separate from annual statistics. Each archive entry stores a date label, one world, editorial prose, a source and a related entry. The order defines shareable event URLs, so retain the existing positions when extending this edition. Unit tests check referential integrity. Five teaching models use local arithmetic and never write to the WDI store.

The independent FastAPI mirror remains optional for bounded year queries and spatial searches. GitHub Pages serves the complete public experience without a persistent process. Indexes are generated locally during the build. There are no database credentials in the client.

## ADR 003 · Motion and map detail

We need to maintain geographic picking accuracy while rotating a globe on a limited rendering budget. During drag, zoom and camera travel, draw the Natural Earth 1:110 million geometry to a 600-pixel canvas. On settlement restore the 1:50 million geometry and 1,050-pixel canvas. Hit testing always uses the latter geometry. A spherical bounding box rejects obvious misses before polygon containment. Hover paints a separate SVG shape so crossing a border does not rebuild the whole globe. The preview is optional. A missing preview falls back to the full geometry.

The flat map uses the Natural Earth I projection. During the build, dot-map.cjs scans the projected 1:50 million polygons at 220 by 112 cell centres. The even–odd rule preserves holes. Shared pixels go to the first matching feature. The build emits 6,305 occupied cells, including unmatched land, in api/v2/dots.json. Of the 217 economies, 155 have at least one cell. The selector covers all 217. A pin marks a cell near the mean projected position of the territory's dots. It does not locate a capital. Dot counts have no demographic meaning. Annual values retain their source precision with a common colour scale from 0 to 100 percent. Missing values and unassigned land are grey. A short colour transition is purely visual.

The release uses SVG, Canvas and CSS with the existing D3 stack. There are no additional runtime packages. The map and model illustrations are separate chunks. Resource reads are shared by immutable release path for the life of the tab, with failed requests evicted. The indicator and profile hooks invalidate the previous view immediately on a key change. The homepage defers artwork until the preview reaches the viewport.

Playback is opt-in. Hiding the tab or pressing the header pause control stops running players. Reduced motion removes decorative movement and smooth camera shifts. Manual playback and direct slider input remain available. The stored motion preference contains no personal identifiers.
