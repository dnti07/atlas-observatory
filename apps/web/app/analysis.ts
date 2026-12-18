import type { Data } from "./core";

export type Ranked = { id: string; value: number; rank: number };
export function rankings(
  ids: string[],
  data: Data,
  year: number,
  ascending: boolean,
): Ranked[] {
  const list = ids
    .flatMap((id) => {
      const value = data[id]?.[year - 1960];
      return id === "WLD" || value == null ? [] : [{ id, value, rank: 0 }];
    })
    .sort(
      (a, b) =>
        (ascending ? 1 : -1) * (a.value - b.value) || a.id.localeCompare(b.id),
    );
  list.forEach((d, i) => {
    d.rank = i > 0 && list[i - 1].value === d.value ? list[i - 1].rank : i + 1;
  });
  return list;
}
export function paired(
  a: Data,
  b: Data,
  id: string,
  year: number,
): [number, number] | null {
  const x = a[id]?.[year - 1960],
    y = b[id]?.[year - 1960];
  return x == null || y == null ? null : [x, y];
}
// Reset the pen after each missing year. No interpolated observations.
export function trace(points: ([number, number] | null)[]) {
  let pen = false;
  return points
    .map((p) => {
      if (!p) {
        pen = false;
        return "";
      }
      const command = pen ? "L" : "M";
      pen = true;
      return command + p[0].toFixed(2) + " " + p[1].toFixed(2);
    })
    .join("");
}
export function domain(
  series: Data,
  ids: string[],
  first: number,
  last: number,
) {
  let min = Infinity,
    max = -Infinity;
  for (const id of ids) {
    for (let y = first; y <= last; y++) {
      const v = series[id]?.[y - 1960];
      if (v != null) {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
  }
  return min === Infinity ? null : { min, max };
}
export function axis(range: { min: number; max: number }, log: boolean) {
  const { min, max } = range;
  if (log && min > 0 && max > min) {
    const first = Math.floor(Math.log10(min)),
      end = Math.ceil(Math.log10(max));
    return {
      ticks: Array.from(
        { length: end - first + 1 },
        (_, n) => 10 ** (n + first),
      ),
      at: (n: number) => (Math.log10(n) - first) / (end - first),
      log: true,
    };
  }
  const step = 10 ** Math.floor(Math.log10(max || 1)) / 4;
  const end = Math.ceil((max || 1) / (4 * step)) * step * 4;
  return {
    ticks: [0, 0.25, 0.5, 0.75, 1].map((i) => i * end),
    at: (n: number) => n / end,
    log: false,
  };
}
export const short = (value: number) =>
  Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumSignificantDigits: 3,
  }).format(value);
