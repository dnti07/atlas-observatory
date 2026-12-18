import math

import pytest
from fastapi.testclient import TestClient

from apps.api.main import app
from apps.api.store import catalog, engine, load
from pipelines.ingest import CODES, normalize

client = TestClient(app)


def test_integrity():
    assert [m["code"] for m in catalog["indicators"]] == CODES
    for m in catalog["indicators"]:
        d = load(m)
        assert d.keys() <= catalog["countries"].keys()
        assert m["license"] == "CC BY-4.0" and m["source"] and m["definition"]
        assert len(d) == m["coverage"]
        assert all(len(v) == 66 for v in d.values())
        years = [
            y
            for vs in d.values()
            for y, v in enumerate(vs, 1960)
            if v is not None and math.isfinite(v)
        ]
        assert (min(years), max(years), len(years)) == (
            m["first"],
            m["last"],
            m["count"],
        )


def test_reject_duplicates():
    r = {
        "countryiso3code": "IND",
        "date": "2000",
        "indicator": {"id": "example"},
        "value": 0,
    }
    assert normalize("example", [r], {"IND"})["IND"][40] == 0
    with pytest.raises(ValueError):
        normalize("example", [r, r], {"IND"})


def test_series():
    url = "/v1/series/EG.ELC.ACCS.ZS/IND"
    assert client.get(url + "?start=2022&end=2022").json()["values"] == {"2022": 99.2}
    assert client.get(url + "?start=2025").json()["values"] == {"2025": None}
    assert client.get(url + "?start=2026").status_code == 422
    assert client.get(url + "?start=2022&end=2001").status_code == 422
    assert client.get("/v1/series/invalid/IND").status_code == 404


def test_spatial():
    r = client.get("/v1/capitals?lon=77.2&lat=28.6&km=100")
    if engine is None:
        assert r.status_code == 503
    else:
        assert "IND" in r.json()


def test_editorial_landmarks():
    """Require an editorial review when upstream revisions change quoted numbers."""
    internet, power, life, research, urban = [
        load(m) for m in catalog["indicators"][:5]
    ]
    assert [round(internet["JPN"][i] - internet["BRA"][i], 1) for i in (40, 62)] == [
        27.1,
        4.4,
    ]
    assert [power["IND"][i] for i in (40, 62)] == [60.3, 99.2]
    assert [round(life["BRA"][i], 1) for i in (59, 61)] == [75.8, 73.0]
    assert (
        next(
            i
            for i, (k, j) in enumerate(zip(research["KOR"], research["JPN"]), 1960)
            if k is not None and j is not None and k > j
        )
        == 2010
    )
    assert (
        next(i for i, v in enumerate(urban["WLD"], 1960) if v is not None and v > 50)
        == 2007
    )


def test_expanded_catalogue_and_advisory():
    indicators = catalog["indicators"]
    assert len(indicators) == 32
    assert sum(m["count"] for m in indicators[:16]) == 148238
    assert sum(m["count"] for m in indicators) == 278250
    research = load(indicators[3])
    assert {
        (k, year)
        for k, row in research.items()
        for year, v in enumerate(row, 1960)
        if v is not None and v > 100
    } == {(k, t) for k in ("VEN", "WLD") for t in range(2005, 2017)}
    for i in (0, 1, 4, 6, 9, 10, 16, 17, 18, 20, 21, 22, 23, 24, 25):
        assert all(
            0 <= v <= 100
            for row in load(indicators[i]).values()
            for v in row
            if v is not None
        )


def test_same_day_additions():
    from apps.api.store import additions, publish

    old = {**catalog, "indicators": catalog["indicators"][:16]}
    assert additions(old, catalog) == catalog["indicators"][16:]
    assert additions(catalog, catalog) == []
    for conflict in (
        dict(old, countries={}),
        dict(old, indicators=list(reversed(old["indicators"]))),
        dict(old, retrieved="2000-01-01"),
    ):
        with pytest.raises(ValueError):
            additions(conflict, catalog)
    with pytest.raises(ValueError):
        additions(catalog, old)
    if engine is not None:
        publish()  # The CI mirror already holds this complete release.
    r = client.get("/v1/series/SP.POP.65UP.TO.ZS/JPN?start=2025&end=2025")
    assert r.json()["values"]["2025"] == pytest.approx(29.9941, abs=0.00001)


def test_age_rings():
    young, middle, old = [load(m) for m in catalog["indicators"][16:19]]
    for k in catalog["countries"]:
        for shares in zip(young[k], middle[k], old[k], strict=True):
            assert sum(shares) == pytest.approx(100, abs=0.001)
    assert [round(old["JPN"][i]) for i in (0, 65)] == [6, 30]
    assert [round(old[k][-1], 1) for k in ("IND", "BRA")] == [7.4, 11.5]
    assert (
        next(t for t, (b, i) in enumerate(zip(old["BRA"], old["IND"]), 1960) if b > i)
        == 1989
    )


def test_water_aviation_and_research_stories():
    water, air, papers = [load(catalog["indicators"][i]) for i in (23, 26, 27)]
    assert [round(water[k][i], 1) for k in ("IND", "WLD") for i in (40, 64)] == [
        79.5,
        95.7,
        80.6,
        91.5,
    ]
    assert (
        next(
            t
            for t, (i, w) in enumerate(zip(water["IND"], water["WLD"]), 1960)
            if i is not None and w is not None and i > w
        )
        == 2010
    )
    assert [round(air["WLD"][i] / 1e9, 2) for i in (59, 60)] == [4.46, 1.77]
    assert air["IND"][63] > air["IND"][59]
    assert air["JPN"][63] < air["JPN"][59]
    assert [round(papers[k][i]) for i in (50, 62) for k in ("IND", "JPN")] == [
        58296,
        107213,
        200488,
        102423,
    ]
    assert (
        next(
            t
            for t, (i, j) in enumerate(zip(papers["IND"], papers["JPN"]), 1960)
            if i is not None and j is not None and i > j
        )
        == 2016
    )
