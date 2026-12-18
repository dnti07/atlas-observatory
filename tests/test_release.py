import math

import pytest
from fastapi.testclient import TestClient

from apps.api.main import app
from apps.api.store import catalog, engine, load
from pipelines.ingest import CODES, normalize

client = TestClient(app)


def test_integrity():
    assert list(m["code"] for m in catalog["indicators"]) == CODES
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
    r = dict(countryiso3code="IND", date="2000", indicator={"id": "example"}, value=0)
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
