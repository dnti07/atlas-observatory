# ATLAS — The World, Explained.

**Understand more. See further.** An independent open-source observatory founded by **Mohammad Hammad Faridi**.

[Explore the observatory](https://dnti07.github.io/atlas-observatory/) · [Compare places](https://dnti07.github.io/atlas-observatory/#Compare) · [Download data](https://dnti07.github.io/atlas-observatory/#Data) · [Methods](https://dnti07.github.io/atlas-observatory/#Methods)

[![Connected World homepage with the interactive globe centred on Africa and Asia](docs/connected-world.jpg)](https://dnti07.github.io/atlas-observatory/)

[![Web tests and Pages](https://github.com/dnti07/atlas-observatory/actions/workflows/pages.yml/badge.svg)](https://github.com/dnti07/atlas-observatory/actions/workflows/pages.yml)
[![Research integrity](https://github.com/dnti07/atlas-observatory/actions/workflows/research.yml/badge.svg)](https://github.com/dnti07/atlas-observatory/actions/workflows/research.yml)

## 01 / Connected World

How is the world connected, and what systems support modern civilisation?

Start with [India in the country explorer](https://dnti07.github.io/atlas-observatory/#Explore). Choose electricity access and move the year from 2000 to 2022. Compare the rural and urban series. A household may have access to power while still facing long interruptions. What would you need to measure next?

| Field note | Question | WDI series |
| --- | --- | --- |
| [A Connected Planet](https://dnti07.github.io/atlas-observatory/#Story0) | Who actually goes online? | IT.NET.USER.ZS |
| [Powering Modern Life](https://dnti07.github.io/atlas-observatory/#Story1) | What can a connection tell us? | EG.ELC.ACCS.ZS |
| [The Changing Human Lifespan](https://dnti07.github.io/atlas-observatory/#Story2) | What happens when mortality risks change? | SP.DYN.LE00.IN |
| [The Geography of Knowledge](https://dnti07.github.io/atlas-observatory/#Story3) | How does research intensity compare? | GB.XPD.RSDV.GD.ZS |
| [The Urban Century](https://dnti07.github.io/atlas-observatory/#Story4) | When did the urban share pass halfway? | SP.URB.TOTL.IN.ZS |

The 18 December 2026 extract contains **99,389 non-null observations** across 16 series, 217 economies and the published World aggregate. The 1990–2025 window includes gaps. Individual series have different coverage. [Inspect the manifest](apps/web/public/data/index.json) for definitions, limitations, publishers, dates, source downloads and SHA-256 checksums.

## Run locally

Use Node 24 and Python 3.12. The website runs independently of the research service.

```sh
cd apps/web
npm ci
npm test
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). For a static export use `npm run build` and serve the generated out directory. See the [operations guide](docs/operations.md) for browser tests, snapshot refreshes, API examples and database setup.

## Inside the observatory

| Path | Responsibility |
| --- | --- |
| [apps/web/app](apps/web/app) | Next.js, React, TypeScript, spherical D3 Canvas rendering, SVG charts, editorial text and CSS themes |
| [pipelines](pipelines) | World Bank CSV ingestion, metadata checks, normalization and manifest generation |
| [apps/api](apps/api) | Optional FastAPI service, typed series queries, transactional SQLAlchemy importer and PostGIS migration |
| [tests](tests) | Data, editorial, endpoint and spatial regression checks |
| [Workflows](.github/workflows) | Browser tests, accessibility scans, asset budget, dependency audit, database verification and Pages |

[Architecture decision](docs/architecture.md) · [Development record and roadmap](docs/development.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Sources, reuse and contact

Code is [MIT licensed](LICENSE). Statistics and metadata are adapted from the [World Bank World Development Indicators](https://datatopics.worldbank.org/world-development-indicators/) and the producers named per series, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). ATLAS selected economies and years, reshaped records and rounded displayed numbers. Retain the source and producer credits on reuse. Boundaries are from [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](docs/world-atlas-LICENSE). Fonts are locally bundled via Fontsource under their respective open font licences.

Editorial explanations and software development used AI assistance. ATLAS is independent. No institutional affiliation or endorsement is implied. [Contact the project](https://github.com/dnti07/atlas-observatory/issues/new) for corrections, research suggestions or collaboration.
