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
export function bands(data: Data, year: number) {
  const values = Object.values(data)
    .flatMap((v) => v[year - 1960] ?? [])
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
  ctx.fillStyle = "#0e1a26";
  ctx.fill();
  ctx.clip();
  ctx.beginPath();
  path(grid);
  ctx.strokeStyle = "#a3b9b94f";
  ctx.lineWidth = 0.65;
  ctx.stroke();
  ctx.strokeStyle = "#191916";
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
  const shade = ctx.createRadialGradient(242, 194, 14, 350, 350, r);
  shade.addColorStop(0, "#fff3d52c");
  shade.addColorStop(0.45, "#ffffff00");
  shade.addColorStop(0.81, "#07112236");
  shade.addColorStop(0.965, "#0614268a");
  shade.addColorStop(1, "#bfe8ffb0");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 700, 700);
  ctx.restore();
}
