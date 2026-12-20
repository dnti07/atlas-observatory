import { type Catalog, fmt } from "./core";
import { flagged } from "./quality";
import { labels, units } from "./stories";

export type Almanac = {
  code: string;
  values: Record<string, Record<number, number | null>>;
};
export const themes = [
  {
    name: "Midnight",
    paper: "#091829",
    ink: "#fff2d9",
    gold: "#efc484",
    muted: "#b1ccd4",
    land: "#456981",
    sea: "#0e2b46",
  },
  {
    name: "Parchment",
    paper: "#f2e8d2",
    ink: "#142e35",
    gold: "#8e482a",
    muted: "#384e51",
    land: "#87a5a2",
    sea: "#e2d8ba",
  },
  {
    name: "Garnet",
    paper: "#321421",
    ink: "#ffeeda",
    gold: "#ffcc90",
    muted: "#e0c2bb",
    land: "#97535b",
    sea: "#46182a",
  },
];
export const collections = [
  { title: "Everyday life", items: [0, 1, 2, 4] },
  { title: "Generations", items: [5, 16, 17, 18] },
  { title: "Public health", items: [12, 13, 25, 30] },
  { title: "Water and energy", items: [23, 24, 22, 21] },
  { title: "Land and climate", items: [15, 20, 28, 11] },
  { title: "Communication", items: [7, 8, 29, 26] },
  { title: "Education and research", items: [6, 14, 3, 27] },
  { title: "Economic access", items: [19, 9, 10, 31] },
];
export type Plate = { place: string; year: number; set: number; style: number };
export const initial: Plate = { place: "IND", year: 2022, set: 0, style: 0 };
export function printLink(p: Plate) {
  return (
    "#Portraits?" +
    new URLSearchParams({
      place: p.place,
      year: String(p.year),
      set: String(p.set),
      style: String(p.style),
    }).toString()
  );
}
export function readPlate(c: Catalog, query: string): Plate | null {
  const params = new URLSearchParams(query);
  const number = (name: string, fallback: number) => {
    const raw = params.get(name);
    return raw === null ? fallback : /^\d+$/.test(raw) ? Number(raw) : NaN;
  };
  const place = params.get("place") ?? initial.place;
  const year = number("year", initial.year),
    set = number("set", 0),
    style = number("style", 0);
  if (
    !Object.hasOwn(c.countries, place) ||
    !(year >= 1960 && year <= 2025) ||
    !collections[set] ||
    !themes[style]
  )
    return null;
  return { place, year, set, style };
}
export function sheetRows(c: Catalog, series: Almanac, p: Plate) {
  if (series.code !== p.place) throw new Error("Mismatched country record");
  return collections[p.set].items.map((i) => {
    const metric = c.indicators[i],
      code = metric.code;
    const annual = series.values[code];
    const history = Array.from({ length: p.year - 1959 }, (_, x) =>
      flagged(code, p.place, x + 1960) ? null : (annual[1960 + x] ?? null),
    );
    const value = history[history.length - 1];
    const withheld = flagged(code, p.place, p.year);
    return {
      metric,
      i,
      label: labels[i],
      unit: units[i],
      history,
      value,
      withheld,
      display: withheld ? "Withheld" : value === null ? "No data" : fmt(value),
    };
  });
}
export type Reading = ReturnType<typeof sheetRows>[number];
