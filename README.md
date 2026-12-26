# ATLAS — The World, Explained.

**[How the code works](CODE_GUIDE.md)** · Trace a map click, an annual observation and the rules for missing data.

**Understand more. See further.** An independent open-source observatory founded by **Mohammad Hammad Faridi**.

[Explore the observatory](https://dnti07.github.io/atlas-observatory/) · [Compare places](https://dnti07.github.io/atlas-observatory/#Compare) · [Download data](https://dnti07.github.io/atlas-observatory/#Data) · [Methods](https://dnti07.github.io/atlas-observatory/#Methods)

[![Connected World homepage with the interactive globe centred on Africa and Asia](docs/connected-world.jpg)](https://dnti07.github.io/atlas-observatory/)

[![Web tests and Pages](https://github.com/dnti07/atlas-observatory/actions/workflows/pages.yml/badge.svg)](https://github.com/dnti07/atlas-observatory/actions/workflows/pages.yml)
[![Research integrity](https://github.com/dnti07/atlas-observatory/actions/workflows/research.yml/badge.svg)](https://github.com/dnti07/atlas-observatory/actions/workflows/research.yml)

## Volume III · The Print Room

[![An ATLAS print with India highlighted on a globe and four published series below](docs/portraits.jpg)](https://dnti07.github.io/atlas-observatory/#Portraits)

[Make a country portrait](https://dnti07.github.io/atlas-observatory/#Portraits). Choose a year between 1960 and 2025, one of eight collections and a paper colour. Download a 2,000 × 2,500 PNG or copy a link to the selection. The same file supplies every displayed value and every point of its history. Each line has its own scale and stops at the chosen year. Historical dates use the current boundary file.

| Open a print | What to look for |
| --- | --- |
| [India · everyday life, 2022](https://dnti07.github.io/atlas-observatory/#Portraits?place=IND&year=2022&set=0&style=0) | Compare internet use and access to electricity. |
| [Japan · generations, 2022](https://dnti07.github.io/atlas-observatory/#Portraits?place=JPN&year=2022&set=1&style=1) | Follow three age groups alongside the total population. |
| [Brazil · everyday life, 2022](https://dnti07.github.io/atlas-observatory/#Portraits?place=BRA&year=2022&set=0&style=2) | Move the year back to 2000. Which lines have gaps? |

The opening globe has four population-share layers. Play the years on one colour scale, then select a country or the published World figure to read the underlying series. Use **/** or **Ctrl / Command + K** to look up a capital, country code, measure, story or archive entry. Arrow keys move through matches, Enter opens one and Escape returns to the page.

## Then & Now

[![Annual internet use from 2000 to 2022, comparing India, Brazil, Japan and the United States](docs/then-now.jpg)](https://dnti07.github.io/atlas-observatory/#Change)

[Make a comparison](https://dnti07.github.io/atlas-observatory/#Change) across up to four places. Choose two years and replay the observations in between. Share the exact selection, save a scalable SVG chart or download the annual comparison as CSV. All panels use a common scale. Missing or flagged endpoints leave the change unavailable.

[Why I built ATLAS · A founder’s report](docs/project-report.md) walks through the choices behind the observatory, a worked example and the limits of the evidence.

## Visual studies

[![GDP per person and life expectancy in 2022. The gold trail follows India through time.](docs/visuals.jpg)](https://dnti07.github.io/atlas-observatory/#Visuals)

| Study | Try it |
| --- | --- |
| [Relationships](https://dnti07.github.io/atlas-observatory/#Visuals) | Pair drinking water with sanitation. Select South Asia, follow India and play from 2000. Open the table to check the individual observations. |
| [Rankings](https://dnti07.github.io/atlas-observatory/#Rankings) | Watch airline traffic change from 2019 to 2020. Read the reporting count as well as the rank. The World aggregate is excluded. |
| [Age structure](https://dnti07.github.io/atlas-observatory/#Ages) | Move India and Japan from 1960 to 2025. Each dial shows the shares aged 0–14, 15–64 and 65 or above. |
| [Country profiles](https://dnti07.github.io/atlas-observatory/#Explore) | Move the gold marker across 32 miniature histories. Select a series to open its globe layer, full chart and source. |

## A world in motion

[![ATLAS time lapse showing national internet use in 2022, with India selected](docs/motion.jpg)](https://dnti07.github.io/atlas-observatory/#Motion)

[Play the maps](https://dnti07.github.io/atlas-observatory/#Motion) to see how 15 percentage measures change over time, including internet use, electricity access, forest cover and immunisation. Start with India in 1990. Move the internet map forward one year. The reading changes from zero to missing. Each dot samples land and carries a national value. Choose any of the 217 economies from the menu, including places smaller than a dot.

In [Worlds](https://dnti07.github.io/atlas-observatory/#Worlds), choose **Run model** to follow the geometry of an Earth measurement, a pulse crossing the seabed, survival in a hypothetical cohort, a binary counter or the stretching of a light wave. Select **Play gallery** in the reading room for a single tour of the eight museum images. The header pause control stops playback and remembers the animation preference.

The map, gallery, globe and models use the browser’s own graphics APIs. [Performance notes and measurements](docs/development.md#motion-and-performance) cover both total resource use and the extra JavaScript.

## Faith, ink and empire · 1401–1500

[![A Qur’an page with Arabic and Persian text in the ATLAS reading room](docs/reading-room.jpg)](https://dnti07.github.io/atlas-observatory/#Fifteenth)

[Enter the reading room](https://dnti07.github.io/atlas-observatory/#Fifteenth) to examine eight works from The Metropolitan Museum of Art, browse 18 readings by subject and follow each record to its source. Dates retain the uncertainty of catalogue descriptions. Some works span the century boundary. The collection explores nine religious traditions alongside trade, writing and mapmaking.

[Download historical world population estimates](https://dnti07.github.io/atlas-observatory/historical.json) for 20 benchmark years from 1000 to 1950. The [US Census Bureau compilation](https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html) preserves disagreements between authors. There are no religious population shares in this series.

The eight local photographs come from [The Met Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) under CC0. Each JPEG filename is the object number. [Collection records](apps/web/app/folios.ts) give individual links, attribution and dating notes.

## Volume II · The historical collection

[![The five engraved world emblems](docs/worlds.jpg)](https://dnti07.github.io/atlas-observatory/#Worlds)

Begin with [a shadow in Alexandria](https://dnti07.github.io/atlas-observatory/#Event0), travel to [Aryabhata’s moving sky](https://dnti07.github.io/atlas-observatory/#Event1), or search [47 historical entries](https://dnti07.github.io/atlas-observatory/#History) through 2021. Each reading has a source and a related passage.

| World | Interactive study |
| --- | --- |
| [Earth](https://dnti07.github.io/atlas-observatory/#Earth) | Estimate circumference from an angle and an arc length |
| [Infrastructure](https://dnti07.github.io/atlas-observatory/#Infrastructure) | Change the length of an optical fibre and inspect propagation delay |
| [Humanity](https://dnti07.github.io/atlas-observatory/#Humanity) | Model survival in a hypothetical birth cohort |
| [Intelligence](https://dnti07.github.io/atlas-observatory/#Intelligence) | Flip four bits and test arithmetic overflow |
| [Discovery](https://dnti07.github.io/atlas-observatory/#Discovery) | Follow a spectral line into the infrared |

## Connected World

How is the world connected, and what systems support modern civilisation?

Start with [India in the country explorer](https://dnti07.github.io/atlas-observatory/#Explore). Choose electricity access and move the year from 2000 to 2022. Compare the rural and urban series. A household may have access to power while still facing long interruptions. What would you need to measure next?

| Field note | Question | WDI series |
| --- | --- | --- |
| [A Connected Planet](https://dnti07.github.io/atlas-observatory/#Story0) | Who actually goes online? | IT.NET.USER.ZS |
| [Powering Modern Life](https://dnti07.github.io/atlas-observatory/#Story1) | What can a connection tell us? | EG.ELC.ACCS.ZS |
| [The Changing Human Lifespan](https://dnti07.github.io/atlas-observatory/#Story2) | What happens when mortality risks change? | SP.DYN.LE00.IN |
| [The Geography of Knowledge](https://dnti07.github.io/atlas-observatory/#Story3) | How does research intensity compare? | GB.XPD.RSDV.GD.ZS |
| [The Urban Century](https://dnti07.github.io/atlas-observatory/#Story4) | When did the urban share pass halfway? | SP.URB.TOTL.IN.ZS |
| [A different age](https://dnti07.github.io/atlas-observatory/#Story5) | How does the balance of generations change? | SP.POP.65UP.TO.ZS |
| [The walk for water](https://dnti07.github.io/atlas-observatory/#Story6) | How far from home can basic drinking water be? | SH.H2O.BASW.ZS |
| [A sky gone quiet](https://dnti07.github.io/atlas-observatory/#Story7) | Did every air network recover at the same pace? | IS.AIR.PSGR |
| [Who gets counted in science?](https://dnti07.github.io/atlas-observatory/#Story8) | What does a fractional publication count mean? | IP.JRN.ARTC.SC |

The 18 December 2026 extract contains **278,250 non-null observations** across 32 series, 217 economies and the published World aggregate. The 1960–2025 window includes gaps. Individual series have different coverage. [Inspect the manifest](apps/web/public/data/index.json) for definitions, limitations, publishers, dates, source downloads and SHA-256 checksums.

**Data advisory** — The [WDI research spending file](https://api.worldbank.org/v2/en/indicator/GB.XPD.RSDV.GD.ZS?downloadformat=csv) in this extract reports values above 100% of GDP for Venezuela and World in 2005–2016. ATLAS withholds these 24 observations from visual analysis, leaving 278,226 unflagged readings. CSV and JSON retain the published values. See the [display rules](apps/web/app/quality.ts) and [review tests](tests/test_release.py).

### Public JSON

[Catalogue](https://dnti07.github.io/atlas-observatory/api/v2/index.json) · [India](https://dnti07.github.io/atlas-observatory/api/v2/IND.json) · [World](https://dnti07.github.io/atlas-observatory/api/v2/WLD.json) · [Geographic audit](https://dnti07.github.io/atlas-observatory/api/v2/geography.json)

Replace IND with a catalogue code. Under values, choose the WDI identifier and calendar year. Missing observations are null. These versioned static resources require no account. The optional server supports spatial queries.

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
