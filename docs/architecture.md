# ADR 001 · Connected World

Release question — How is the world connected, and what systems support modern civilisation?

A visitor must be able to select an economy from a spherical map or keyboard list, inspect an annual observation, compare the same measure across economies, trace it to its producer and export it. Five guided readings use exactly the same data and controls. No login, analytics, runtime API keys or interpolation. Future worlds and live telemetry are outside this release.

Publish one versioned, validated WDI extract with a Next static export. GitHub Pages can serve the complete experience during upstream outages. D3 spherical rotation and clipping provide geographic picking without a GPU dependency. SVG keeps historical marks inspectable. The optional FastAPI research service reads the same snapshot, with PostGIS for persisted spatial queries. No second client datastore, tile server or paid account required.

Acceptance gates include null/zero distinction, source IDs and coverage, identical comparison years, mobile navigation, browser interaction, keyboard alternatives and source downloads. Revisions require a new manifest and review of the five narratives. Never refresh during page load.

## ADR 002 · Long history and public data

Use one 1960–2025 annual grid. A new SQL constraint admits earlier years. A build step transposes those series into 218 date-keyed JSON profiles at /api/v2/. The browser loads the manifest and internet layer first, fetching the rest when charts are requested. Raw arrays are an internal storage format. Read startYear before indexing or prefer the named-year API.

Keep historical interpretation separate from annual statistics. Each archive entry stores a date label, one world, editorial prose, a source and a related entry. The order defines shareable event URLs, so retain the existing positions when extending this edition. Unit tests check referential integrity. Five teaching models use local arithmetic and never write to the WDI store.

The independent FastAPI mirror remains optional for bounded year queries and spatial searches. GitHub Pages serves the complete public experience without a persistent process. Indexes are generated locally during the build. There are no database credentials in the client.
