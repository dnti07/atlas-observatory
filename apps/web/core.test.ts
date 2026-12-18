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
    "IT.NET.USER.ZS EG.ELC.ACCS.ZS SP.DYN.LE00.IN GB.XPD.RSDV.GD.ZS SP.URB.TOTL.IN.ZS SP.POP.TOTL SE.ADT.LITR.ZS IT.CEL.SETS.P2 IT.NET.BBND.P2 EG.ELC.ACCS.RU.ZS EG.ELC.ACCS.UR.ZS SP.RUR.TOTL SH.DYN.MORT SP.DYN.TFRT.IN SE.SEC.ENRR AG.LND.TOTL.K2",
  );
  for (const arr of [labels, units, limits]) expect(arr).toHaveLength(16);
  expect(stories).toHaveLength(5);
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
