BEGIN;
ALTER TABLE observations DROP CONSTRAINT observations_year_check;
ALTER TABLE observations ADD CONSTRAINT observations_year_check CHECK(year BETWEEN 1960 AND 2025);
COMMIT;
