import { it, expect } from "vitest";
import { csv, rows, fmt, Metric } from "./app/core";
import { labels, units, limits, stories } from "./app/stories";
import catalog from "./public/data/index.json";
it("keeps absent years distinct from zero", () => {
  expect(rows({ IND: [0, null] }, ["IND", "XXX"], 1960)).toEqual([0, null]);
  expect(fmt(null)).toBe("No data");
  expect(fmt(0)).toBe("0");
});
it("exports original observations with attribution", () => {
  const out = csv(
    { IND: [null, 0] },
    catalog.indicators[0] as Metric,
    catalog.retrieved,
  );
  expect(out.split("\r\n")).toHaveLength(2);
  expect(out).toContain("IND,1961,0,IT.NET.USER.ZS,https://data.worldbank.org");
});
it("binds the story sequence and units to the release contract", () => {
  expect(catalog.indicators.map((x) => x.code).join(" ")).toBe(
    "IT.NET.USER.ZS EG.ELC.ACCS.ZS SP.DYN.LE00.IN GB.XPD.RSDV.GD.ZS SP.URB.TOTL.IN.ZS SP.POP.TOTL SE.ADT.LITR.ZS IT.CEL.SETS.P2 IT.NET.BBND.P2 EG.ELC.ACCS.RU.ZS EG.ELC.ACCS.UR.ZS SP.RUR.TOTL SH.DYN.MORT SP.DYN.TFRT.IN SE.SEC.ENRR AG.LND.TOTL.K2 SP.POP.0014.TO.ZS SP.POP.1564.TO.ZS SP.POP.65UP.TO.ZS NY.GDP.PCAP.KD AG.LND.FRST.ZS EG.FEC.RNEW.ZS EG.CFT.ACCS.ZS SH.H2O.BASW.ZS SH.STA.BASS.ZS SH.IMM.IDPT IS.AIR.PSGR IP.JRN.ARTC.SC EN.GHG.CO2.PC.CE.AR5 IT.NET.SECR.P6 SH.XPD.CHEX.GD.ZS SE.XPD.TOTL.GD.ZS",
  );
  for (const arr of [labels, units, limits]) expect(arr).toHaveLength(32);
  expect(stories).toHaveLength(9);
});

import { events, worlds } from "./app/chronicle";
import { result } from "./app/Worlds";
it("keeps historical references and related readings navigable", () => {
  const titles = new Set(events.map((e) => e[2]));
  expect(titles.size).toBe(events.length);
  for (const e of events) {
    expect(titles.has(e[5])).toBe(true);
    expect(new URL(e[4]).protocol).toBe("https:");
  }
  worlds.forEach((_, i) =>
    expect(events.filter((e) => e[1] === i).length).toBeGreaterThanOrEqual(5),
  );
});
it("calculates each model in its stated units", () => {
  expect(result(0, 7.2)).toBe("40,000 km");
  expect(result(1, 6500)).toBe("65 ms");
  expect(result(2, 35)).toBe("9,650 survivors");
  expect(result(3, 9)).toBe("1001");
  expect(result(4, 6)).toBe("3,500 nm");
});

import { chronology, firstFolio } from "./app/chronicle";
import { folios } from "./app/folios";
import benchmarks from "./public/historical.json";
it("preserves existing links and indexes every folio once", () => {
  expect(firstFolio).toBe(29);
  expect(chronology.slice().sort((a, b) => a - b)).toEqual(
    events.map((_, i) => i),
  );
  expect(folios.filter((f) => f.image)).toHaveLength(8);
  expect(events[30][2]).toBe("Two languages on one page");
});
it("keeps population reconstructions separate by source", () => {
  const years = benchmarks.estimates;
  expect(Object.keys(years)).toHaveLength(20);
  expect(years["1500"]["Durand (1974)"]).toEqual([440, 540]);
  for (const year of Object.values(years))
    for (const values of Object.values(year)) {
      expect(values.length).toBeLessThanOrEqual(2);
      expect(values[0]).toBeGreaterThan(0);
      expect(values.at(-1)).toBeGreaterThanOrEqual(values[0]);
    }
});
import { bands, stops } from "./app/globeDraw";
it("keeps zero, missing reports and tied values distinct when recolouring", () => {
  const d = {
    A: [null, 0],
    B: [null, 0],
    C: [null, 22],
    D: [null, 83],
    E: [null, null],
  };
  expect(bands(d, 1960).breaks).toHaveLength(0);
  const { colors } = bands(d, 1961);
  expect(colors.get("A")).toBe(stops[0]);
  expect(colors.get("A")).toBe(colors.get("B"));
  expect(colors.get("C")).not.toBe(colors.get("B"));
  expect(colors.has("E")).toBe(false);
});
it("covers every experiment at both ends of its scale", () => {
  expect(result(0, 1)).toBe("288,000 km");
  expect(result(0, 20)).toBe("14,400 km");
  expect(result(1, 100)).toBe("1 ms");
  expect(result(1, 20000)).toBe("200 ms");
  expect(result(2, 0)).toBe("10,000 survivors");
  expect(result(2, 250)).toBe("7,500 survivors");
  expect(result(3, 0)).toBe("0000");
  expect(result(3, 15)).toBe("1111");
  expect(result(4, 0)).toBe("500 nm");
  expect(result(4, 12)).toBe("6,500 nm");
});

import { rankings, paired, trace, axis, domain } from "./app/analysis";
import { flagged, chartData, researchCode } from "./app/quality";
import { storyMetrics, mapLayers } from "./app/stories";

it("ranks unrounded values, sharing ties and skipping gaps and aggregates", () => {
  const data = {
    AAA: [0],
    BBB: [7.001],
    CCC: [7.001],
    DDD: [null],
    EEE: [7.0009],
    WLD: [999],
  };
  const keys = Object.keys(data).reverse();
  const ordered = rankings(keys, data, 1960, false);
  expect(ordered.map(({ id, rank }) => [id, rank])).toEqual([
    ["BBB", 1],
    ["CCC", 1],
    ["EEE", 3],
    ["AAA", 4],
  ]);
  expect(rankings(keys, data, 1960, true).map((d) => d.rank)).toEqual([
    1, 2, 3, 3,
  ]);
  expect(rankings(keys, data, 1961, true)).toEqual([]);
});
it("pairs observations for the same economy and year and lifts the pen over a gap", () => {
  const a = { A: [0, 1, null, 3] },
    b = { A: [1, 2, 3, 4] };
  const points = [1960, 1961, 1962, 1963].map((t) => paired(a, b, "A", t));
  expect(points).toEqual([[0, 1], [1, 2], null, [3, 4]]);
  expect(trace(points)).toBe("M0.00 1.00L1.00 2.00M3.00 4.00");
  expect(paired(a, b, "B", 1960)).toBeNull();
});
it("fixes the scale across years and only logs strictly positive ranges", () => {
  expect(domain({ A: [null] }, ["A"], 1960, 1960)).toBeNull();
  expect(domain({ A: [null, 0, 2], B: [9] }, ["A", "B"], 1960, 1962)).toEqual({
    min: 0,
    max: 9,
  });
  expect(axis({ min: 0, max: 1 }, true).log).toBe(false);
  expect(axis({ min: 0, max: 0 }, false).at(0)).toBe(0);
  expect(axis({ min: 1, max: 100 }, true).at(10)).toBeCloseTo(0.5);
});
it("withholds the specific R&D outliers without changing the source object", () => {
  const row = Array.from({ length: 66 }, (_, i) => i);
  const raw = { VEN: row, WLD: row, IND: row };
  const displayed = chartData(researchCode, raw);
  expect(
    Object.values(displayed)
      .flat()
      .filter((x) => x == null),
  ).toHaveLength(24);
  expect(displayed.IND).toEqual(row);
  expect(displayed.VEN.slice(44, 58)).toEqual([
    44,
    ...Array(12).fill(null),
    57,
  ]);
  expect(raw.WLD[45]).toBe(45);
  expect(flagged(researchCode, "IND", 2010)).toBe(false);
  expect(chartData("SP.POP.TOTL", raw)).toBe(raw);
});
it("matches each story to a series and restricts the map to percentage layers", () => {
  expect(storyMetrics).toEqual([0, 1, 2, 3, 4, 18, 23, 26, 27]);
  expect(storyMetrics).toHaveLength(stories.length);
  expect(new Set(mapLayers).size).toBe(15);
  for (const i of mapLayers) expect(units[i].startsWith("%")).toBe(true);
});

import {
  readSelection,
  changeLink,
  compareEnds,
  changeCSV,
  changeUnit,
} from "./app/change";
import type { Catalog } from "./app/core";
const release = catalog as Catalog;
it("round trips comparisons with stable source codes and one to four places", () => {
  const expected = { index: 23, places: ["IND", "WLD"], from: 2000, to: 2024 };
  const link = changeLink("SH.H2O.BASW.ZS", expected.places, 2000, 2024);
  expect(readSelection(release, link.split("?")[1])).toEqual(expected);
  for (const field of [
    "i=bad",
    "places=IND,IND",
    "places=IND,BRA,JPN,WLD,USA",
    "from=1999.5",
    "from=2022&to=1999",
    "to=2027",
    "places=constructor",
    "places=__proto__",
    "places=XXX",
    "places=",
  ])
    expect(readSelection(release, field), field).toBeNull();
  for (const m of catalog.indicators) {
    const s = readSelection(release, "i=" + m.code)!;
    expect(s.from).toBeGreaterThanOrEqual(m.first);
    expect(s.to).toBeLessThanOrEqual(m.last);
    expect(s.from).toBeLessThan(s.to);
  }
});
it("calculates differences before rounding and preserves sparse years", () => {
  const sel = { index: 0, from: 1990, to: 1992, places: ["IND", "BRA"] };
  const data = {
    IND: Array(30).fill(null).concat([0, null, 2.009]),
    BRA: Array(30).fill(null).concat([null, 0, 3]),
  };
  const r = compareEnds(release, data, sel);
  expect(r[0].delta).toBe(2.009);
  expect(r[1].delta).toBeNull();
  expect(r[0].observations[1].state).toBe("missing");
  expect(changeUnit(0)).toBe("percentage points");
  expect(changeUnit(14)).toBe("percentage points");
  expect(changeUnit(2)).toBe("years at birth");
  const file = changeCSV(release, r, sel);
  expect(file.split("\r\n")).toHaveLength(7);
  expect(file).toContain('"IND","1990","0","reported"');
  expect(file).toContain('"IND","1991","","missing"');
});
it("identifies an advisory without exporting a flagged change", () => {
  const s = { index: 3, places: ["VEN"], from: 2016, to: 2017 };
  const raw = { VEN: Array(56).fill(null).concat([1001, 2]) };
  const table = compareEnds(release, raw, s);
  expect(table[0].delta).toBeNull();
  expect(changeCSV(release, table, s)).toContain('"VEN","2016","","flagged"');
  expect(raw.VEN[56]).toBe(1001);
});

import { indexEntries, matches } from "./app/searchIndex";
import { frontColors } from "./app/globeDraw";
import {
  collections,
  initial,
  readPlate,
  printLink,
  sheetRows,
} from "./app/portrait";
import internetRelease from "./public/data/IT.NET.USER.ZS.json";
import researchRelease from "./public/data/GB.XPD.RSDV.GD.ZS.json";

// Build small records from the committed snapshot. CI runs unit tests before the export.
function record(code: string, index: number, values: (number | null)[]) {
  return {
    code,
    values: Object.fromEntries(
      catalog.indicators.map((m, i) => [
        m.code,
        Object.fromEntries(
          values.map((value, j) => [1960 + j, i === index ? value : null]),
        ),
      ]),
    ),
  };
}
const india = record("IND", 0, internetRelease.IND);
const venezuela = record("VEN", 3, researchRelease.VEN);

it("keeps the cover atlas on fixed bounds and excludes World from explorer fifths", () => {
  const data = {
    A: [0, 0],
    B: [20, 10],
    C: [60, 20],
    D: [100, 30],
    WLD: [88, 90],
    E: [40, 40],
    M: [null, null],
  };
  const { colors } = bands(data, 1960, true);
  expect(colors.get("A")).toEqual(frontColors[0]);
  expect(colors.get("B")).toEqual(frontColors[1]);
  expect(colors.get("E")).toEqual(frontColors[2]);
  expect(colors.get("C")).toEqual(frontColors[3]);
  expect(colors.get("D")).toEqual(frontColors[4]);
  expect(colors.has("M")).toBe(false);
  expect(bands(data, 1961).breaks).toEqual([10, 20, 30, 40]);
});
it("matches codes, capital cities, historical objects and accents", () => {
  const list = indexEntries(catalog);
  expect(matches(list, "JPN")[0].place).toBe("JPN");
  expect(matches(list, "New Delhi")[0].place).toBe("IND");
  expect(matches(list, "Cote d'Ivoire")[0].place).toBe("CIV");
  expect(matches(list, "IT.NET.USER.ZS")[0].measure).toBe(0);
  expect(matches(list, "Bihari").some((x) => x.href.startsWith("#Event"))).toBe(
    true,
  );
  expect(matches(list, "[<>]")).toEqual([]);
});
it("round trips links and binds every portrait series exactly once", () => {
  const requested = { place: "TUV", year: 1960, set: 5, style: 2 };
  expect(collections.flatMap((c) => c.items).sort((a, b) => a - b)).toEqual(
    labels.map((_, i) => i),
  );
  expect(readPlate(catalog, printLink(requested).split("?")[1])).toEqual(
    requested,
  );
  for (const bad of [
    "place=bogus",
    "place=__proto__",
    "style=-1",
    "year=1964.1",
    "year=2040",
    "set=8",
    "set=abc",
  ]) {
    expect(readPlate(catalog, bad)).toBeNull();
  }
});
it("ends the print at its stated year without substituting, bridging or leaking other observations", () => {
  const india1991 = sheetRows(catalog, india, { ...initial, year: 1991 })[0];
  expect(india1991.history.slice(-2)).toEqual([0, null]);
  expect(india1991.history).toHaveLength(32);
  expect(india1991.display).toBe("No data");
  const flagged = sheetRows(catalog, venezuela, {
    ...initial,
    place: "VEN",
    year: 2008,
    set: 6,
  })[2];
  expect(flagged.display).toBe("Withheld");
  expect(flagged.history.slice(-4)).toEqual([null, null, null, null]);
  expect(() =>
    sheetRows(catalog, india, { ...initial, place: "BRA" }),
  ).toThrow();
});
