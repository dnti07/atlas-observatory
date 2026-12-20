import type { Catalog } from "./core";
import { folios } from "./folios";
import { events, worlds, firstFolio } from "./chronicle";
import { labels, stories } from "./stories";

export type Destination = {
  title: string;
  section: string;
  detail: string;
  href: string;
  hint?: string;
  place?: string;
  measure?: number;
};
const fixed: Destination[] = [
  {
    title: "Country portraits",
    section: "Print room",
    detail: "Create a map and four histories",
    href: "#Portraits",
    hint: "export print atlas download poster",
  },
  {
    title: "Then & now",
    section: "Chart",
    detail: "Compare two years and export a chart",
    href: "#Change",
  },
  {
    title: "Faith, ink and empire",
    section: "Archive",
    detail: "Fifteenth-century art and manuscripts",
    href: "#Fifteenth",
    hint: "15th religion history medieval",
  },
  {
    title: "Earth in time",
    section: "Map",
    detail: "15 layers in motion",
    href: "#Motion",
    hint: "time lapse",
  },
  {
    title: "Relationships",
    section: "Chart",
    detail: "Plot two indicators",
    href: "#Visuals",
  },
  {
    title: "Age structure",
    section: "Chart",
    detail: "Compare generations",
    href: "#Ages",
  },
  {
    title: "Rankings",
    section: "Chart",
    detail: "Order economies by year",
    href: "#Rankings",
  },
  ...worlds.map((w) => ({
    title: w.title,
    section: "World",
    detail: w.name,
    href: "#" + w.name,
  })),
  ...stories.map(([title, detail], i) => ({
    title,
    section: "Story",
    detail,
    href: "#Story" + i,
  })),
  ...events.map(([date, w, title, body], i) => ({
    title,
    section: "History",
    detail: date + " · " + worlds[w].name,
    href: "#Event" + i,
    hint: [
      body,
      folios[i - firstFolio]?.tradition,
      folios[i - firstFolio]?.place,
      folios[i - firstFolio]?.work,
    ].join(" "),
  })),
];
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const aliases: Record<string, string> = {
  USA: "US America",
  GBR: "UK Britain",
  KOR: "South Korea",
  EGY: "Egypt",
  TUR: "Turkey",
  CIV: "Ivory Coast",
  ARE: "UAE",
  RUS: "Russia",
  VNM: "Vietnam",
};
export function indexEntries(c?: Catalog): Destination[] {
  return [
    ...fixed,
    ...(c
      ? Object.entries(c.countries).map(([place, m]) => ({
          title: m.name,
          section: place === "WLD" ? "Aggregate" : "Place",
          detail: [place, m.capital, m.region].filter(Boolean).join(" · "),
          href: "#Explore",
          place,
          hint: aliases[place],
        }))
      : []),
    ...(c?.indicators.map((m, measure) => ({
      title: labels[measure],
      section: "Indicator",
      detail: m.code + " · " + m.first + "–" + m.last,
      hint: m.name,
      measure,
      href: "#Explore",
    })) ?? []),
  ];
}
export function matches(items: Destination[], query: string) {
  if (!query.trim()) return items.slice(0, 7);
  const q = fold(query);
  if (!q) return [];
  const words = q.split(" ");
  return items
    .flatMap((item) => {
      const name = fold(item.title),
        more = fold(item.section + " " + item.detail + " " + (item.hint ?? ""));
      if (!words.every((w) => name.includes(w) || more.includes(w))) return [];
      const score =
        name === q
          ? 0
          : item.place?.toLowerCase() === q
            ? 1
            : name.startsWith(q)
              ? 2
              : name.includes(q)
                ? 3
                : fold(item.detail).split(" ").includes(q)
                  ? 4
                  : 5;
      return [{ item, score }];
    })
    .sort((a, b) => a.score - b.score)
    .map((row) => row.item);
}
