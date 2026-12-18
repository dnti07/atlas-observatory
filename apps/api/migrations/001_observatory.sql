BEGIN;
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE releases (
  version date PRIMARY KEY,
  manifest jsonb NOT NULL
);
CREATE TABLE economies (
  version date REFERENCES releases,
  code varchar(3) NOT NULL,
  name text NOT NULL,
  capital geometry(Point,4326),
  PRIMARY KEY(version, code)
);
CREATE INDEX capital_gix ON economies USING gist(capital);
CREATE TABLE indicators (
  version date REFERENCES releases,
  code text NOT NULL,
  metadata jsonb NOT NULL,
  PRIMARY KEY(version,code)
);
CREATE TABLE observations (
  version date NOT NULL,
  economy varchar(3) NOT NULL,
  indicator text NOT NULL,
  year smallint NOT NULL CHECK(year BETWEEN 1990 AND 2025),
  value double precision NOT NULL CHECK(value > '-Infinity'::float8 AND value < 'Infinity'::float8),
  PRIMARY KEY(version,economy,indicator,year),
  FOREIGN KEY(version,economy) REFERENCES economies,
  FOREIGN KEY(version,indicator) REFERENCES indicators
);
CREATE INDEX layer_idx ON observations(version,indicator,year);
COMMIT;
