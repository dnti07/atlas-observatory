import {
  geoBounds,
  geoContains,
  geoGraticule10,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection } from "geojson";
import type { Data } from "./core";
import { resource } from "./resources";

const grid = geoGraticule10();
export const stops = ["#364958", "#587484", "#88a5ac", "#b7c8c2", "#f0dfba"];
function loadMap(key: string) {
  return resource<Topology<{ countries: GeometryCollection }>>(key).then(
    (t) => {
      const map: FeatureCollection = feature(t, t.objects.countries);
      return map.features;
    },
  );
}
async function geography() {
  const [fine, coarse] = await Promise.all([
    loadMap("world"),
    loadMap("api/v2/preview").catch(() => undefined),
  ]);
  const indexed = fine.map((shape) => ({ shape, bounds: geoBounds(shape) }));
  function countryAt(point: [number, number]) {
    const [x, y] = point;
    return indexed.find(
      ({ shape, bounds: [[w, s], [e, n]] }) =>
        y >= s &&
        y <= n &&
        (w <= e ? x >= w && x <= e : x >= w || x <= e) &&
        geoContains(shape, point),
    )?.shape.properties?.code as string | undefined;
  }
  return { fine, coarse: coarse ?? fine, countryAt };
}
export type Geography = Awaited<ReturnType<typeof geography>>;
let pending: ReturnType<typeof geography> | undefined;
export const getGlobe = () =>
  (pending ??= geography().catch((error) => {
    pending = undefined;
    throw error;
  }));
export const frontColors = [
  "#204069",
  "#366e96",
  "#69abc0",
  "#badae0",
  "#f2d49c",
];
export function bands(data: Data, year: number, absolute = false) {
  if (absolute) {
    const breaks = [20, 40, 60, 80],
      colors = new Map<string, string>();
    for (const [key, series] of Object.entries(data)) {
      const value = series[year - 1960];
      if (value != null)
        colors.set(key, frontColors[breaks.filter((n) => value >= n).length]);
    }
    return { breaks, colors };
  }
  const values = Object.entries(data)
    .flatMap(([k, v]) => (k === "WLD" ? [] : (v[year - 1960] ?? [])))
    .sort((a, b) => a - b);
  const breaks = values.length
    ? [0.2, 0.4, 0.6, 0.8].map((q) => values[Math.floor(values.length * q)])
    : [];
  const colors = new Map<string, string>();
  for (const [key, series] of Object.entries(data)) {
    const v = series[year - 1960];
    if (v != null) colors.set(key, stops[breaks.filter((b) => v > b).length]);
  }
  return { breaks, colors };
}
export function draw(
  canvas: HTMLCanvasElement,
  land: Geography,
  projection: GeoProjection,
  colors: Map<string, string>,
  moving: boolean,
  active?: string,
  hero = false,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = moving ? 600 : 1050;
  if (canvas.width !== size) canvas.width = canvas.height = size;
  const scale = size / 700,
    r = projection.scale();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 700, 700);
  const path = geoPath(projection, ctx);
  ctx.save();
  ctx.beginPath();
  ctx.arc(350, 350, r, 0, Math.PI * 2);
  const ocean = ctx.createRadialGradient(250, 212, 4, 350, 350, r);
  ocean.addColorStop(0, "#214460");
  ocean.addColorStop(0.78, "#0c263d");
  ocean.addColorStop(1, "#071526");
  ctx.fillStyle = hero ? ocean : "#0e1a26";
  ctx.fill();
  ctx.clip();
  ctx.beginPath();
  path(grid);
  ctx.strokeStyle = "#a3b9b94f";
  ctx.lineWidth = 0.65;
  ctx.stroke();
  ctx.strokeStyle = hero ? "#112339" : "#191916";
  ctx.lineWidth = 0.55;
  for (const f of moving ? land.coarse : land.fine) {
    const id = f.properties?.code;
    ctx.beginPath();
    path(f);
    ctx.fillStyle =
      id && id === active ? "#d49c46" : (colors.get(id) ?? "#49474b");
    ctx.fill();
    ctx.stroke();
  }
  if (hero && !moving) {
    // Fine parallel marks recall an engraved globe. They never encode values.
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.beginPath();
    for (let x = -700; x < 1400; x += 4) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 620, 700);
    }
    ctx.strokeStyle = "#102538";
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
  }
  const shade = ctx.createRadialGradient(242, 194, 14, 350, 350, r);
  shade.addColorStop(0, "#fff3d52c");
  shade.addColorStop(0.45, "#ffffff00");
  shade.addColorStop(0.81, "#07112236");
  shade.addColorStop(0.935, hero ? "#020c247e" : "#0614268a");
  if (hero) shade.addColorStop(0.986, "#57b3ef50");
  shade.addColorStop(1, "#bfe8ffb0");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 700, 700);
  ctx.restore();
}
