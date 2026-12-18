from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import text

from .store import catalog, db_date, engine, series, version

app = FastAPI(title="ATLAS · Connected World", version="2.0.0")


class Annual(BaseModel):
    indicator: str
    economy: str
    retrieved: str
    values: dict[int, float | None]


@app.get("/v1/catalog")
def manifest():
    return catalog


@app.get("/v1/series/{indicator}/{economy}")
def observations(
    indicator: str,
    economy: str,
    start: int = Query(1960, ge=1960, le=2025),
    end: int = Query(2025, ge=1960, le=2025),
) -> Annual:
    if start > end:
        raise HTTPException(422, "Start must precede or equal end")
    if economy not in catalog["countries"] or indicator not in {
        m["code"] for m in catalog["indicators"]
    }:
        raise HTTPException(404, "Unknown economy or indicator")
    values = series(indicator, economy, start, end)
    return Annual(
        indicator=indicator,
        economy=economy,
        retrieved=version,
        values={y: values.get(y) for y in range(start, end + 1)},
    )


@app.get("/v1/capitals")
def capitals(
    lon: float = Query(ge=-180, le=180),
    lat: float = Query(ge=-90, le=90),
    km: int = Query(500, ge=1, le=5000),
):
    """Return economies with capital coordinates inside a geodesic radius. Requires PostGIS."""
    if engine is None:
        raise HTTPException(503, "PostGIS mirror not configured")
    with engine.connect() as conn:
        return (
            conn.execute(
                text(
                    "SELECT code FROM economies WHERE version=:v AND ST_DWithin(capital::geography, ST_SetSRID(ST_MakePoint(:x,:y),4326)::geography,:radius) ORDER BY code"
                ),
                dict(v=db_date, x=lon, y=lat, radius=km * 1000),
            )
            .scalars()
            .all()
        )
