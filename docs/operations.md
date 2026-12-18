# Operations

## Web release

Use Node 24. Run from apps/web in a clean checkout. The Pages workflow uses the repository prefix. For a root domain omit NEXT_PUBLIC_BASE_PATH.

```sh
npm ci
npm audit --audit-level=high
npm test
NEXT_PUBLIC_BASE_PATH=/atlas-observatory npm run build
npx playwright install chromium
site=$(mktemp -d)
ln -s "$PWD/out" "$site/atlas-observatory"
python -m http.server 8091 --directory "$site" &
server=$!
npx playwright test
kill "$server"
```

The web workflow publishes the static export from main through GitHub Actions. The research workflow separately checks Python and PostGIS. Review both before merging a refresh. To roll back, revert the affected commit via PR and wait for redeployment.

## Research API

Run from repository root. No database is needed for catalog and series endpoints.

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r apps/api/requirements.txt pytest httpx
python -m pytest -q
python -m uvicorn apps.api.main:app
```

[OpenAPI UI](http://127.0.0.1:8000/docs) lists validated parameters and response schemas.

| GET path | Semantics |
| --- | --- |
| /v1/catalog | Full release manifest and economy directory |
| /v1/series/IT.NET.USER.ZS/IND?start=2000&end=2022 | Inclusive annual values, null for missing years. Unknown identifiers return 404 and invalid ranges return 422 |
| /v1/capitals?lon=77.2&lat=28.6&km=100 | Economy codes with capital points within the geodesic radius. Returns 503 in file mode |

### Docker Compose

Set POSTGRES_PASSWORD to a fresh, long alphanumeric secret in the shell. The database is internal. The HTTP port binds to loopback.

```sh
docker compose up -d --wait db
docker compose run --rm --build ingest
docker compose up -d --build api
curl --fail 'http://127.0.0.1:8000/v1/capitals?lon=77.2&lat=28.6&km=100'
```

The migration runs on initial volume creation. Import each dated version once. A duplicate version fails transactionally. On restart with an existing import, start db and api only. For an existing empty PostGIS database, apply apps/api/migrations/001_observatory.sql with psql and ON_ERROR_STOP, set DATABASE_URL using the postgresql+psycopg driver, then run python -m apps.api.store. Use a separate read-only account for hosted queries. Put TLS and rate limits in front of any public API. The Pages deployment requires none of these credentials.

## Data refresh

1. Create a clean branch. Install curl and Python 3.12. Run `python pipelines/ingest.py` from the root with access to api.worldbank.org.
2. Inspect the diff under apps/web/public/data. The extractor reads the WDI Series metadata, directory and per-indicator ZIP files. It rejects licence changes, duplicate keys, non-finite values and malformed files. Series arrays start at 1990. Offset 35 means 2025. Missing values stay null.
3. Compare manifest dates, producer notes, coverage, exceptions and checksums. Review large changes against the source ZIPs. Live upstream files can be revised. Use a Git commit to reproduce the exact archived extract.
4. Run both test suites. Recheck every quoted number and the five editorial landmarks. Update copy and tests together if evidence changes. Commit the manifest with all series. Record the revision in development.md.
5. For a database mirror, back up the previous database and import the new version before switching the API. Keep the prior image and release rows for rollback.
