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
                text("SELECT 1 FROM releases WHERE version=:v"), dict(v=db_date)
            ):
                raise RuntimeError("Missing release")
            return dict(
                conn.execute(
                    text(
                        "SELECT year,value FROM observations WHERE version=:v AND economy=:e AND indicator=:i AND year BETWEEN :a AND :b ORDER BY year"
                    ),
                    dict(v=db_date, e=economy, i=code, a=start, b=end),
                ).all()
            )
    m = next(m for m in catalog["indicators"] if m["code"] == code)
    return {
        i: v
        for i, v in enumerate(load(m).get(economy, []), 1990)
        if start <= i <= end and v is not None
    }


def publish():
    if engine is None:
        raise RuntimeError("DATABASE_URL required")
    with engine.begin() as conn:
        conn.execute(
            text("INSERT INTO releases VALUES (:v,CAST(:m AS jsonb))"),
            dict(v=db_date, m=json.dumps(catalog)),
        )
        conn.execute(
            text(
                "INSERT INTO economies VALUES (:v,:c,:n,ST_SetSRID(ST_MakePoint(:x,:y),4326))"
            ),
            [
                dict(
                    v=db_date,
                    c=k,
                    n=c["name"],
                    x=float(c["lon"]) if c["lon"] else None,
                    y=float(c["lat"]) if c["lat"] else None,
                )
                for k, c in catalog["countries"].items()
            ],
        )
        for m in catalog["indicators"]:
            conn.execute(
                text("INSERT INTO indicators VALUES (:v,:i,CAST(:m AS jsonb))"),
                dict(v=db_date, i=m["code"], m=json.dumps(m)),
            )
            conn.execute(
                text("INSERT INTO observations VALUES (:v,:c,:i,:y,:val)"),
                [
                    dict(v=db_date, c=c, i=m["code"], y=y, val=val)
                    for c, vs in load(m).items()
                    for y, val in enumerate(vs, 1990)
                    if val is not None
                ],
            )


if __name__ == "__main__":
    publish()
