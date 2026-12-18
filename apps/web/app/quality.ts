import type { Data } from "./core";

export const researchCode = "GB.XPD.RSDV.GD.ZS";
export const advisory =
  "The World Bank file reports R&D shares above 100% of GDP for Venezuela and the World aggregate in 2005–2016. ATLAS withholds these 24 readings from charts, comparisons and rankings pending verification. The original values remain in CSV and JSON downloads.";
export const flagged = (code: string, id: string, year: number) =>
  code === researchCode &&
  (id === "VEN" || id === "WLD") &&
  year >= 2005 &&
  year <= 2016;

export function chartData(code: string, data: Data): Data {
  if (code !== researchCode) return data;
  const copy = { ...data };
  for (const id of ["VEN", "WLD"])
    if (data[id])
      copy[id] = data[id].map((v, i) =>
        flagged(code, id, i + 1960) ? null : v,
      );
  return copy;
}
