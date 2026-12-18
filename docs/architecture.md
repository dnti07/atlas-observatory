# ADR 001 · Connected World

Release question — How is the world connected, and what systems support modern civilisation?

A visitor must be able to select an economy from a spherical map or keyboard list, inspect an annual observation, compare the same measure across economies, trace it to its producer and export it. Five guided readings use exactly the same data and controls. No login, analytics, runtime API keys or interpolation. Future worlds and live telemetry are outside this release.

Publish one versioned, validated WDI extract with a Next static export. GitHub Pages can serve the complete experience during upstream outages. D3 spherical rotation and clipping provide geographic picking without a GPU dependency. SVG keeps historical marks inspectable. The optional FastAPI research service reads the same snapshot, with PostGIS for persisted spatial queries. No second client datastore, tile server or paid account required.

Acceptance gates include null/zero distinction, source IDs and coverage, identical comparison years, mobile navigation, browser interaction, keyboard alternatives and source downloads. Revisions require a new manifest and review of the five narratives. Never refresh during page load.
