# Why I built ATLAS

**Mohammad Hammad Faridi** · Founder’s report · 19 December 2026

[Open ATLAS](https://dnti07.github.io/atlas-observatory/) · [Try Then & Now](https://dnti07.github.io/atlas-observatory/#Change) · [Inspect the data](https://dnti07.github.io/atlas-observatory/#Data)

## 01 · How it started

Honestly, I just felt like building it. I had nothing particular in mind when I started. If you asked me what I was going to do with ATLAS once it was finished, I wouldn’t have had much of an answer.

I could give you a long list of reasons now. Most of them came along while I was making it.

Take a small question. How many people in India used the internet in 2000? You can look that up in a few seconds. But once the number is there, I want to see another year. Then I want to put Brazil beside it. Then I want to know how someone decided what counted as using the internet in the first place.

Those are three quite different things to ask of the same number. I wanted to be able to do all three without losing my place.

### What made it worth finishing

I like the freedom of opening an atlas without knowing which page I want. A country catches my eye. A name in the margin sends me somewhere else. That became the point of the project for me. Someone should be able to arrive with no particular question, just as I did, and find one worth following.

I called the first collection *Connected World*. The word “connected” starts with familiar things like electricity, a phone signal or a flight. It also leaves room for a manuscript, a journey or an idea that crossed a border long before there was a cable under the sea.

## 02 · What a visitor can do

[Start with Earth](https://dnti07.github.io/atlas-observatory/#Explore). Rotate the globe or pick a place by name. Move the year and look across the miniature histories in the country profile. Each miniature has its own scale. A steep line in one is a reason to look more closely. Open a shared scale before comparing it with another.

[Compare places](https://dnti07.github.io/atlas-observatory/#Compare) when the question is about a single measure. The nine [field notes](https://dnti07.github.io/atlas-observatory/#Stories) cover internet use, electricity, life expectancy, research spending, urbanisation, ageing, drinking water, aviation and scientific publishing. Each includes an interactive chart, a limit on interpretation and a source.

| View | What to try | What to check |
| --- | --- | --- |
| [Relationships](https://dnti07.github.io/atlas-observatory/#Visuals) | Follow GDP per person and life expectancy | Each dot requires both readings in one year. A pattern cannot tell us which variable caused the other. |
| [Rankings](https://dnti07.github.io/atlas-observatory/#Rankings) | Compare air travel before and after 2020 | A country can move because another country stopped reporting. |
| [Age structure](https://dnti07.github.io/atlas-observatory/#Ages) | Compare India and Japan in 1960 and 2025 | Each ring covers a whole population. Equal arcs can represent very different numbers of people. |
| [Time lapse](https://dnti07.github.io/atlas-observatory/#Motion) | Switch among 15 percentage measures | Each land dot carries a national value. Its area says nothing about how many people live there. |
| [Then & Now](https://dnti07.github.io/atlas-observatory/#Change) | Select up to four places and two years | The plots share one vertical scale. A missing endpoint leaves the change unavailable. |

## 03 · Twenty-two years online

![The Then and Now comparison of internet use in India, Brazil, Japan and the United States from 2000 to 2022](then-now.jpg)

The [indicator definition](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/IT.NET.USER.ZS) counts people who went online at least once during the preceding three months, from any location. A single use can qualify. It tells us little about speed, affordability or how often someone could get online.

| Economy | 2000 | 2022 | Change in percentage points |
| --- | ---: | ---: | ---: |
| India | 0.53% | 55.90% | +55.37 |
| Brazil | 2.87% | 80.53% | +77.66 |
| Japan | 29.99% | 84.92% | +54.93 |
| United States | 43.08% | 92.73% | +49.65 |

India and Japan gained almost the same number of percentage points over these 22 years. Yet their 2022 figures were still about 29 points apart. Brazil started much closer to India and ended much closer to Japan. The starting point changes what an apparently similar gain means.

For India the subtraction uses 55.9 minus 0.5275324499. Rounded at the end, that is a gain of 55.37 percentage points. A relative percentage increase would divide by the starting value and answer a different question.

Source — International Telecommunication Union via [World Bank WDI, IT.NET.USER.ZS](https://data.worldbank.org/indicator/IT.NET.USER.ZS). Calculations use the [archived observations](../apps/web/public/data/IT.NET.USER.ZS.json) retrieved on 18 December 2026. The four economies illustrate a comparison. They do not represent a global sample.

## 04 · Why the gaps matter

Try setting India’s internet-use chart to 1990. The file reports zero. Move forward a year and the file contains no observation. Drawing both years at zero would make a claim about 1991 that the source never made. The simplest honest mark there is a gap.

### A problem in the source itself

In the archived [research expenditure series](../apps/web/public/data/GB.XPD.RSDV.GD.ZS.json), 24 entries exceed 100% of GDP. The affected rows are Venezuela and the World aggregate for 2005 through 2016 inclusive. The cause remains unresolved. Guessing a decimal correction would make the picture easier to read and the evidence harder to trust.

ATLAS keeps the source values in the original series CSV and JSON. Its [display rule](../apps/web/app/quality.ts) withholds them from visual analysis. The comparison CSV leaves their numeric fields empty and labels them as flagged. This is different from a year in which the source supplied no value.

### How much is actually there

The release covers 217 economies and the published World aggregate, 32 indicators and 66 calendar years, from 1960 to 2025. That gives 460,416 possible cells. The files contain 278,250 values and 182,166 empty cells. With the 24 flagged readings withheld, 278,226 values remain for display.

Some measures begin decades after 1960. Some stop before 2025. A blank cell may fall outside the producer’s publication window. The aggregate follows the producer’s method. Taking a simple average of the displayed countries would give a different statistic.

## 05 · Before the annual series

The fifteenth century belongs in an atlas of connections. The kind of evidence changes when we go back that far.

In the [reading room](https://dnti07.github.io/atlas-observatory/#Fifteenth), look at the Qur’an leaf attributed to India, probably from the early fifteenth century. The long horizontal strokes are part of the Bihari script. In the margins, Persian commentary runs at an angle to the Arabic text. Two languages share a single page.

That observation leads to a question about how a reader might have used the page. The [museum record](https://www.metmuseum.org/art/collection/search/453337) cannot tell us how widespread that reading practice was. The place attribution and the date both carry uncertainty. A surviving religious object cannot supply a population share for a faith.

The same caution matters even when a historical source gives a number. For the year 1500, the [US Census Bureau compilation](https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html) lists 425 million people in the reconstruction by McEvedy and Jones. Durand gives a range of 440–540 million. Combining them into a precise average would hide the disagreement.

The [historical table](../apps/web/public/historical.json) preserves the authors separately at 20 benchmark dates between 1000 and 1950. The wider archive contains 47 readings. Its fifteenth-century collection has 18 entries and eight museum images. Editorial links connect related readings without asserting that one event caused another.

## 06 · How the observatory works

### From a published file to the globe

The [Python pipeline](../pipelines/ingest.py) reads the World Bank directory, indicator metadata and CSV archives. It checks the indicator code and licence, rejects duplicate country-year keys and non-finite values, and keeps zero distinct from missing data. The [manifest](../apps/web/public/data/index.json) records producers, definitions, coverage, update and retrieval dates, source links and checksums.

The build publishes the data in two directions. An indicator file lets the globe draw all economies for one measure. A country file lets the profile draw all 32 histories after one request. A comparison only needs the relevant measure. The site uses a digest of the manifest to distinguish releases in browser caches.

### What runs in the browser

Next.js exports a static React and TypeScript application for GitHub Pages. D3 projects geography onto a canvas. While the globe is moving it draws a simpler coastline. More detail returns when it settles. SVG carries the annual traces, endpoints and study graphics. The natural boundary data matches 214 of 217 economies. Channel Islands, Gibraltar and Tuvalu remain reachable through the selector.

### When a database is useful

An optional [FastAPI service](../apps/api/main.py) reads the same evidence and supports bounded year queries. The SQLAlchemy and PostgreSQL mirror uses PostGIS for geographic searches, including capitals within a chosen radius. Docker Compose can run that stack independently. The public website operates from its export without relying on a running database.

## 07 · How to check the work

1. Open [Then & Now](https://dnti07.github.io/atlas-observatory/#Change) and select Internet use, 2000 and 2022. Keep India, Brazil, Japan and the United States.
2. Press Play years. Each point represents a reported year. The common scale stays fixed while the years advance. The endpoint differences update during playback.
3. Open the table for the stored values. Save the comparison CSV to inspect all 92 country-year rows, including any gaps. The final row for each place carries the calculated change when both endpoints exist.
4. Save the SVG to keep the chart, unit, source code, licence and retrieval date together. Copy the link to reopen the selection. A link identifies the chosen years and places. Archive the files or cite a Git revision when a result must survive future source revisions.
5. For a second check, change the measure to electricity access. In India, the archived share rose from 60.3% to 99.2% over the same years. A connection can exist even when service is interrupted. Reliability would require another measure.

The [test suite](../tests/test_release.py) checks counts, checksums, age-group totals and figures quoted in the stories. [Browser scenarios](../apps/web/atlas.spec.ts) cover navigation, motion preferences, keyboard access, exports and colour contrast. The [development record](development.md) includes performance measurements and limitations. Automated checks cannot substitute for people trying the site on their own devices.

## 08 · What I can claim

I founded ATLAS, chose its questions and directed the product and visual design. I used AI assistance for software development, testing, editorial drafts and this report. The published observations belong to the named producers. ATLAS reorganises them, visualises them and calculates the differences it labels.

The work is independent and open source. It carries no institutional endorsement. The code is under the [MIT licence](../LICENSE). The selected WDI series use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The museum images use The Met’s [Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) terms. Source records and attribution should travel with reused material.

Independent review of the historical interpretations, more testing with screen readers and physical phones, and a fresh check of the flagged observations remain worthwhile. The [issue tracker](https://github.com/dnti07/atlas-observatory/issues) is open for corrections. A useful report gives the place, year, indicator and the source a reader thinks should be checked.

### The short answer

If someone asks why I built ATLAS, the honest answer is still “Just like that.” I like that I can open it today, choose a place I wasn’t thinking about five minutes ago, and leave with a question I didn’t have when I arrived.

*Mohammad Hammad Faridi*
