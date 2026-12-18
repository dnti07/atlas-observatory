"""Extract published estimates in millions. Keep point estimates and ranges distinct."""

import json
import re
import subprocess
from datetime import datetime, UTC
from pathlib import Path

URL = "https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html"
SOURCES = [
    "Biraben (1980)",
    "Durand (1974)",
    "Haub (1995)",
    "McEvedy & Jones (1978)",
    "Thomlinson (1975)",
    "UN (1973)",
    "UN (1999)",
    "US Census Bureau",
]


def extract(html):
    table = html.split("Biraben</th>", 1)[1].split("</tbody>", 1)[0]
    headings = re.findall(r"<th[^>]*>(.*?)</th>", table.split("</tr>")[0], re.S)
    if [re.sub(r"<.*?>|\s", "", h) for h in headings] != [
        "Durand",
        "Haub",
        "McEvedyandJones",
        "Thomlinson",
        "UN,1973",
        "UN,1999",
        "USCB",
    ]:
        raise ValueError("Check source columns")
    data = {}
    for row in re.findall(r"<tr>(.*?)</tr>", table, re.S):
        cells = [
            re.sub(r"<.*?>", "", c).strip().replace(",", "")
            for c in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)
        ]
        if not cells or not re.fullmatch(r"1\d{3} AD", cells[0]):
            continue
        if len(cells) != 14:
            raise ValueError(cells)
        y = cells[0][:4]
        estimates = {}
        for name, cols in zip(
            SOURCES,
            [(3,), (4, 5), (6,), (7,), (8, 9), (10, 11), (12,), (13,)],
            strict=True,
        ):
            numbers = [int(cells[i]) for i in cols if i < len(cells) and cells[i]]
            if numbers:
                estimates[name] = numbers
        flat = [v for values in estimates.values() for v in values]
        if min(flat) != int(cells[1]) or max(flat) != int(cells[2] or cells[1]):
            raise ValueError(y)
        data[y] = estimates
    if len(data) != 20:
        raise ValueError("Check benchmark years")
    return dict(
        url=URL,
        retrieved=datetime.now(UTC).date().isoformat(),
        unit="millions of people",
        area="World",
        estimates=data,
    )


if __name__ == "__main__":
    html = subprocess.check_output(["curl", "-fsSL", "--retry", "3", URL], text=True)
    Path("apps/web/public/historical.json").write_text(
        json.dumps(extract(html), indent=2) + "\n"
    )
