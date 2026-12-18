export const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export type Data = Record<string, (number | null)[]>;
export type Country = {
  name: string;
  capital: string;
  region: string;
  lat: string;
  lon: string;
};
export type Metric = {
  name: string;
  code: string;
  unit: string;
  definition: string;
  source: string;
  limit: string;
  license: string;
  first: number;
  last: number;
  count: number;
  coverage: number;
  updated: string;
  url: string;
  sha256: string;
};
export type Catalog = {
  countries: Record<string, Country>;
  indicators: Metric[];
  retrieved: string;
};
export const years = Array.from({ length: 66 }, (_, i) => 1960 + i);
export function fmt(v: number | null | undefined) {
  return v == null
    ? "No data"
    : v !== 0 && Math.abs(v) < 0.01
      ? v.toPrecision(2)
      : v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
export function rows(d: Data, ids: string[], year: number) {
  return ids.map((id) => d[id]?.[year - 1960] ?? null);
}
export async function read<T>(file: string): Promise<T> {
  // Keep cached catalogues, country files and layers on the same release.
  const revision = process.env.NEXT_PUBLIC_ATLAS_DATA;
  const dated = file.startsWith("data/") || /^api\/v2\/[A-Z]{3}$/.test(file);
  const r = await fetch(
    base + "/" + file + ".json" + (revision && dated ? "?v=" + revision : ""),
  );
  if (!r.ok) throw Error(file);
  return r.json();
}
export function csv(d: Data, m: Metric, date: string) {
  return [
    "economy,year,value,indicator,source,license,retrieved",
    ...Object.entries(d).flatMap(([c, vs]) =>
      vs.flatMap((v, i) =>
        v == null
          ? []
          : [
              [
                c,
                i + 1960,
                v,
                m.code,
                "https://data.worldbank.org/indicator/" + m.code,
                m.license,
                date,
              ].join(","),
            ],
      ),
    ),
  ].join("\r\n");
}
