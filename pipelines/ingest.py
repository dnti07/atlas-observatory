"""Rebuild the public, annual WDI extract. Run from repository root."""

import csv
import hashlib
import io
import json
import math
import subprocess
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from pathlib import Path

OUT = Path("apps/web/public/data")
BASE = "https://api.worldbank.org/v2/"
CODES = [
    "IT.NET.USER.ZS",
    "EG.ELC.ACCS.ZS",
    "SP.DYN.LE00.IN",
    "GB.XPD.RSDV.GD.ZS",
    "SP.URB.TOTL.IN.ZS",
    "SP.POP.TOTL",
    "SE.ADT.LITR.ZS",
    "IT.CEL.SETS.P2",
    "IT.NET.BBND.P2",
    "EG.ELC.ACCS.RU.ZS",
    "EG.ELC.ACCS.UR.ZS",
    "SP.RUR.TOTL",
    "SH.DYN.MORT",
    "SP.DYN.TFRT.IN",
    "SE.SEC.ENRR",
    "AG.LND.TOTL.K2",
]


def get(path):
    return json.loads(
        subprocess.check_output(
            ["curl", "-fsSL", "--retry", "3", "--max-time", "35", BASE + path]
        )
    )


def series(code):
    meta = get(f"sources/2/series/{code}/metadata?format=json")["source"][0]["concept"][
        0
    ]["variable"][0]
    m = {x["id"]: x["value"] for x in meta["metatype"]}
    print(code, m.get("License_Type"), m.get("Unitofmeasure"), flush=True)
    path = f"en/indicator/{code}?downloadformat=csv"
    raw = download(path)
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        [name] = [
            n for n in archive.namelist() if n.startswith("API_") and n.endswith(".csv")
        ]
        lines = archive.read(name).decode("utf-8-sig").splitlines()
    if meta["id"] != code or "World Development Indicators" not in lines[0]:
        raise ValueError(code)
    updated = next(csv.reader([lines[2]]))[1]
    rows = []
    for record in csv.DictReader(lines[4:]):
        for y in range(1960, 2026):
            v = record[str(y)]
            rows.append(
                dict(
                    countryiso3code=record["Country Code"],
                    indicator=dict(id=record["Indicator Code"]),
                    date=y,
                    value=float(v) if v else None,
                )
            )
    if len(rows) < 200 * 66:
        raise ValueError("Incomplete file")
    return code, m, path, {"lastupdated": updated}, rows


def download(path):
    return subprocess.check_output(
        ["curl", "-fsSL", "--retry", "3", "--max-time", "90", BASE + path]
    )


def normalize(code, rows, countries):
    data = {}
    seen = set()
    for r in rows:
        c, y, v = r["countryiso3code"], int(r["date"]), r["value"]
        if c not in countries:
            continue
        if (c, y) in seen or r["indicator"]["id"] != code or not 1960 <= y <= 2025:
            raise ValueError(r)
        seen.add((c, y))
        if v is None:
            continue
        if not math.isfinite(v):
            raise ValueError(r)
        data.setdefault(c, [None] * 66)[y - 1960] = v
    if not data:
        raise ValueError(code)
    return data


def main():
    h, cs = get("country?format=json&per_page=500")
    if len(cs) != h["total"]:
        raise ValueError("Incomplete geography")
    countries = {
        c["id"]: dict(
            name=c["name"],
            region=c["region"]["value"],
            capital=c["capitalCity"],
            lat=c["latitude"],
            lon=c["longitude"],
        )
        for c in cs
        if c["region"]["value"] != "Aggregates" or c["id"] == "WLD"
    }
    with ThreadPoolExecutor(5) as pool:
        batch = list(pool.map(series, CODES))
    manifest = []
    files = {}
    for code, m, path, h, rows in batch:
        if m.get("License_Type") != "CC BY-4.0":
            raise ValueError(code)
        data = normalize(code, rows, countries)
        years = [
            1960 + i
            for values in data.values()
            for i, v in enumerate(values)
            if v is not None
        ]
        raw = json.dumps(data, sort_keys=True, separators=(",", ":")).encode()
        files[code + ".json"] = raw
        manifest.append(
            dict(
                code=code,
                name=m["IndicatorName"],
                definition=m["Longdefinition"],
                source=m["Source"],
                unit=m.get("Unitofmeasure", ""),
                limit=m.get("Limitationsandexceptions", ""),
                license=m["License_Type"],
                url=BASE + path,
                updated=h["lastupdated"],
                first=min(years),
                last=max(years),
                coverage=len(data),
                count=len(years),
                sha256=hashlib.sha256(raw).hexdigest(),
            )
        )
    files["index.json"] = json.dumps(
        dict(
            retrieved=datetime.now(UTC).date().isoformat(),
            startYear=1960,
            endYear=2025,
            countries=countries,
            indicators=manifest,
        ),
        ensure_ascii=False,
        indent=1,
    ).encode()
    OUT.mkdir(parents=True, exist_ok=True)
    for name, raw in files.items():
        (OUT / name).write_bytes(raw)


if __name__ == "__main__":
    main()
