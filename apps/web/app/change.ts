import type { Catalog, Data } from "./core";
import { units } from "./stories";
import { flagged } from "./quality";

export type Selection = {
  index: number;
  from: number;
  to: number;
  places: string[];
};
const defaults = ["IND", "BRA", "JPN", "USA"];

export function readSelection(c: Catalog, query: string): Selection | null {
  const params = new URLSearchParams(query);
  const index = params.has("i")
    ? c.indicators.findIndex((m) => m.code === params.get("i"))
    : 0;
  if (index < 0) return null;
  const m = c.indicators[index];
  const places = params.get("places")?.split(",") ?? defaults;
  if (
    places.length > 4 ||
    new Set(places).size !== places.length ||
    places.some((k) => !Object.hasOwn(c.countries, k))
  )
    return null;
  const to = params.has("to")
    ? Number(params.get("to"))
    : Math.min(2022, m.last);
  const from = params.has("from")
    ? Number(params.get("from"))
    : Math.max(m.first, Math.min(2000, to - 1));
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < m.first ||
    to > m.last ||
    from >= to
  )
    return null;
  return { index, from, to, places };
}

export function changeLink(
  code: string,
  places: string[],
  from?: number,
  to?: number,
) {
  const query = new URLSearchParams({ i: code, places: places.join(",") });
  if (from != null && to != null) {
    query.set("from", String(from));
    query.set("to", String(to));
  }
  return "#Change?" + query.toString();
}
export function changeUnit(index: number) {
  return units[index].includes("%") ? "percentage points" : units[index];
}
export function compareEnds(c: Catalog, data: Data, selection: Selection) {
  const { index, places, from, to } = selection;
  const code = c.indicators[index].code;
  return places.map((id) => {
    const observations = Array.from({ length: to - from + 1 }, (_, j) => {
      const year = from + j,
        withheld = flagged(code, id, year);
      const value = withheld ? null : (data[id]?.[year - 1960] ?? null);
      return {
        year,
        value,
        state: withheld ? "flagged" : value == null ? "missing" : "reported",
      };
    });
    const a = observations[0].value,
      b = observations[observations.length - 1].value;
    return {
      id,
      name: c.countries[id].name,
      observations,
      delta: a == null || b == null ? null : b - a,
    };
  });
}
export type Comparison = ReturnType<typeof compareEnds>;
export function changeCSV(c: Catalog, rows: Comparison, s: Selection) {
  const m = c.indicators[s.index];
  const field = (v: unknown) =>
    '"' + String(v ?? "").replaceAll('"', '""') + '"';
  return [
    [
      "economy",
      "year",
      "value",
      "status",
      "unit",
      "from",
      "to",
      "end_minus_start",
      "change_unit",
      "indicator",
      "retrieved",
      "license",
      "source",
    ],
    ...rows.flatMap((r) =>
      r.observations.map((o) => [
        r.id,
        o.year,
        o.value,
        o.state,
        units[s.index],
        s.from,
        s.to,
        o.year === s.to ? r.delta : null,
        changeUnit(s.index),
        m.code,
        c.retrieved,
        m.license,
        m.url,
      ]),
    ),
  ]
    .map((row) => row.map(field).join(","))
    .join("\r\n");
}
