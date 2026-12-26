# ATLAS · From a country click to a number you can check

Pick India on the globe and choose electricity access in 2022. Why does a value appear at all, and what happens if you choose a year the source never reported? Start with those two questions. They connect the geography, the data pipeline and the chart.

[Explore the globe](https://dnti07.github.io/atlas-observatory/) · [Open the release catalogue](apps/web/public/data/index.json) · [Read the project report](docs/project-report.md)

## Two paths through the same snapshot

```mermaid
flowchart TD
  A[World Bank indicator rows] --> B[Validate and align years in Python]
  B --> C[Indicator files and catalogue]
  C --> D[Static web resources]
  C --> E[Prepare country profiles]
  C --> F[Optional FastAPI service]
  D --> G[Apply display rules]
  E --> H[Country explorer]
  G --> I[Compare years or print a portrait]
  F --> J[Series queries]
```

The public site can read files directly. A separate API supports clients that need explicit queries. You can understand the website without setting up PostgreSQL.

| Read in order | What happens there |
| --- | --- |
| [pipelines/ingest.py · normalize](pipelines/ingest.py#L102-L119) | Check the indicator, year, economy, duplicates and finite values. Allocate one array per economy with observed data. |
| [write_release](pipelines/ingest.py#L142) | Check licensing and definitions. Count actual observations and record dates, coverage, sources and file digests. |
| [apps/web/prepare.cjs](apps/web/prepare.cjs) | Attach country codes to map geometry and transpose indicator files into country files for the static build. |
| [app/page.tsx](apps/web/app/page.tsx#L41) and [resources.ts](apps/web/app/resources.ts#L7) | Hold the selected view, countries and indicator. Reuse pending and completed reads. Remove failed reads so they can be retried. |
| [Globe.tsx · hit](apps/web/app/Globe.tsx#L152-L163) and [globeDraw.ts](apps/web/app/globeDraw.ts) | Convert a pointer position to globe coordinates. Reverse the projection, find the containing country and check that its code exists in the catalogue. |
| [page.tsx · pick](apps/web/app/page.tsx#L140) | Move the chosen economy to the front, remove duplicates, keep the comparison length and open Explore. |
| [change.ts](apps/web/app/change.ts#L60) and [quality.ts](apps/web/app/quality.ts#L6) | Classify reported, missing and flagged observations before computing a difference. |
| [Portraits.tsx](apps/web/app/Portraits.tsx), [portrait.ts](apps/web/app/portrait.ts) and [engrave.ts](apps/web/app/engrave.ts) | Separate the portrait controls, shareable settings and artwork. |
| [apps/api/main.py](apps/api/main.py#L22) and [store.py](apps/api/store.py) | Validate a requested range, read the series and return an explicit entry for each requested year. |

## Read a value by hand

The annual series runs from 1960 through 2025, inclusive. In [core.ts](apps/web/app/core.ts#L39) the lookup is `d[id]?.[year - 1960] ?? null`. The index starts at zero. Optional chaining handles an absent economy. The final operator preserves a genuine zero.

Run this beside the repository README with Python 3.

```python
import json
from pathlib import Path

file = Path("apps/web/public/data/EG.ELC.ACCS.ZS.json")
india = json.loads(file.read_text(encoding="utf-8"))["IND"]
print(india[2022 - 1960], india[2025 - 1960])
```

The committed snapshot returns **99.2** and **None**. The first number is a percentage. The second means there is no observation for that year. [compareEnds](apps/web/app/change.ts#L60-L83) leaves the change empty if either endpoint is absent. With two percentage observations, the subtraction gives percentage points.

A second safeguard applies to 24 R&D readings. [The display rule](apps/web/app/quality.ts) withholds the affected Venezuela and World values for 2005–2016 while keeping the underlying downloads intact. The historical archive has a [separate pipeline](pipelines/historical.py). A dated historical entry cannot fill an annual indicator gap.

## Test a change

Run `npm ci`, `npm test` and `npm run dev` inside [apps/web](apps/web). The [frontend tests](apps/web/core.test.ts) check the calculation helpers. The [release tests](tests/test_release.py#L34-L53) exercise duplicates, zero, missing years and invalid ranges in Python.

For a new metric, start at the indicator list and the release manifest. Update units and chart rules together, recheck the release, then recreate country files. For a globe interaction, test the edge of the sphere, open water and a small country using the country selector. A valid map hit needs both geography and a catalogue entry.
