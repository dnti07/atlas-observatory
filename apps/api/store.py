"""Immutable local snapshot or transactional PostGIS mirror."""

import hashlib
import json
import os
from datetime import date
from pathlib import Path

from sqlalchemy import create_engine, text

root = Path(__file__).resolve().parents[1] / "web/public/data"
catalog = json.loads((root / "index.json").read_bytes())
version = catalog["retrieved"]
db_date = date.fromisoformat(version)
engine = (
    create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
    if os.getenv("DATABASE_URL")
    else None
)


def load(m):
    raw = (root / (m["code"] + ".json")).read_bytes()
    if hashlib.sha256(raw).hexdigest() != m["sha256"]:
        raise ValueError(m["code"])
    return json.loads(raw)


def series(code, economy, start, end):
    if engine is not None:
        with engine.connect() as conn:
            if not conn.scalar(
                text(
                    "SELECT 1 FROM indicators WHERE version=:v AND code=:i AND metadata->>'sha256'=:digest"
                ),
                {
                    "v": db_date,
                    "i": code,
                    "digest": next(
                        m["sha256"] for m in catalog["indicators"] if m["code"] == code
                    ),
                },
            ):
                raise RuntimeError("Missing release")
            return dict(
                conn.execute(
                    text(
                        "SELECT year,value FROM observations WHERE version=:v AND economy=:e AND indicator=:i AND year BETWEEN :a AND :b ORDER BY year"
                    ),
                    {"v": db_date, "e": economy, "i": code, "a": start, "b": end},
                ).all()
            )
    m = next(m for m in catalog["indicators"] if m["code"] == code)
    return {
        i: v
        for i, v in enumerate(load(m).get(economy, []), 1960)
        if start <= i <= end and v is not None
    }


def additions(previous, target):
    """Only extend a same-day release when all prior metadata and hashes match."""
    before, after = previous["indicators"], target["indicators"]
    if {**previous, "indicators": []} != {**target, "indicators": []} or after[
        : len(before)
    ] != before:
        raise ValueError(
            "The existing release differs. Preserve it and publish on a new date."
        )
    return after[len(before) :]


def publish():
    if engine is None:
        raise RuntimeError("DATABASE_URL required")
    with engine.begin() as conn:
        params = {"v": db_date, "m": json.dumps(catalog)}
        inserted = conn.scalar(
            text(
                "INSERT INTO releases VALUES (:v,CAST(:m AS jsonb)) ON CONFLICT(version) DO NOTHING RETURNING version"
            ),
            params,
        )
        missing = catalog["indicators"]
        if inserted is None:
            previous = conn.scalar(
                text("SELECT manifest FROM releases WHERE version=:v FOR UPDATE"),
                params,
            )
            missing = additions(previous, catalog)
            if not missing:
                return
            conn.execute(
                text("UPDATE releases SET manifest=CAST(:m AS jsonb) WHERE version=:v"),
                params,
            )
        else:
            conn.execute(
                text(
                    "INSERT INTO economies VALUES (:v,:c,:n,ST_SetSRID(ST_MakePoint(:x,:y),4326))"
                ),
                [
                    {
                        "v": db_date,
                        "c": k,
                        "n": c["name"],
                        "x": float(c["lon"]) if c["lon"] else None,
                        "y": float(c["lat"]) if c["lat"] else None,
                    }
                    for k, c in catalog["countries"].items()
                ],
            )
        for m in missing:
            conn.execute(
                text("INSERT INTO indicators VALUES (:v,:i,CAST(:m AS jsonb))"),
                {"v": db_date, "i": m["code"], "m": json.dumps(m)},
            )
            conn.execute(
                text("INSERT INTO observations VALUES (:v,:c,:i,:y,:val)"),
                [
                    {"v": db_date, "c": c, "i": m["code"], "y": y, "val": val}
                    for c, vs in load(m).items()
                    for y, val in enumerate(vs, 1960)
                    if val is not None
                ],
            )


if __name__ == "__main__":
    publish()
