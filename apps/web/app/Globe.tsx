import { useEffect, useRef, useState } from "react";
import {
  geoOrthographic,
  geoPath,
  geoGraticule10,
  geoContains,
  geoDistance,
} from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection } from "geojson";
import { Catalog, Data, fmt, read } from "./core";

const stops = ["#34414a", "#586870", "#819295", "#b4bfb8", "#ecdec0"];
const grid = geoGraticule10();
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
export default function Globe({
  catalog,
  data,
  year,
  pick,
  hero = false,
  active,
}: {
  catalog: Catalog;
  data: Data;
  year: number;
  pick: (id: string) => void;
  hero?: boolean;
  active?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [land, setLand] = useState<FeatureCollection>();
  const [error, setError] = useState(false);
  const [angle, rotate] = useState([44, 24]);
  const [zoom, scale] = useState(1);
  const [hover, setHover] = useState("");
  const drag = useRef<number[]>([]);
  const [lon, lat] = angle;
  const projection = geoOrthographic()
    .translate([350, 350])
    .scale(316 * zoom)
    .rotate([-lon, -lat]);
  const values = Object.values(data)
    .flatMap((v) => v[year - 1960] ?? [])
    .sort((a, b) => a - b);
  const breaks = [0.2, 0.4, 0.6, 0.8].map(
    (q) => values[Math.floor(values.length * q)],
  );
  useEffect(() => {
    read<any>("world")
      .then((w) =>
        setLand(
          feature(w, w.objects.countries) as unknown as FeatureCollection,
        ),
      )
      .catch(() => setError(true));
  }, []);
  useEffect(() => {
    if (active) {
      const c = catalog.countries[active];
      if (c.lon && c.lat) rotate([+c.lon, +c.lat]);
    }
  }, [active, catalog]);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !land) return;
    ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
    ctx.clearRect(0, 0, 700, 700);
    const path = geoPath(projection, ctx);
    ctx.save();
    ctx.beginPath();
    ctx.arc(350, 350, 316 * zoom, 0, Math.PI * 2);
    ctx.shadowBlur = 44;
    ctx.shadowColor = "#d2b98644";
    ctx.fillStyle = "#101920";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.clip();
    ctx.beginPath();
    path(grid);
    ctx.strokeStyle = "#a495724a";
    ctx.lineWidth = 0.65;
    ctx.stroke();
    for (const f of land.features) {
      const id = f.properties?.code,
        v = data[id]?.[year - 1960];
      ctx.beginPath();
      path(f);
      ctx.fillStyle =
        id && (id === hover || id === active)
          ? "#d49c46"
          : v == null
            ? "#444044"
            : stops[breaks.filter((b) => v > b).length];
      ctx.fill();
      ctx.strokeStyle = "#191916";
      ctx.lineWidth = 0.55;
      ctx.stroke();
    }
    const shade = ctx.createRadialGradient(287, 260, 40, 350, 350, 316 * zoom);
    shade.addColorStop(0, "#ffffff00");
    shade.addColorStop(0.83, "#0f121728");
    shade.addColorStop(0.97, "#0c0b0988");
    shade.addColorStop(1, "#f1d9a6bb");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 700, 700);
    ctx.restore();
  }, [land, lon, lat, zoom, year, data, hover, active, hero]);
  const cities = [
    [77, 28],
    [0, 51],
    [139, 35],
    [31, 30],
    [103, 1],
    [36, -1],
    [46, 24],
    [116, 40],
    [2, 48],
    [90, 23],
    [29, 41],
    [18, -34],
    [73, 19],
    [55, 25],
    [-74, 41],
  ];
  const visible = cities
    .filter((c) => geoDistance(c as [number, number], [lon, lat]) < 1.5)
    .map((c) => projection(c as [number, number])!);
  function hit(e: React.PointerEvent) {
    const box = e.currentTarget.getBoundingClientRect(),
      p: [number, number] = [
        ((e.clientX - box.left) * 700) / box.width,
        ((e.clientY - box.top) * 700) / box.height,
      ];
    if (Math.hypot(p[0] - 350, p[1] - 350) > 316 * zoom) return "";
    const point = projection.invert!(p);
    const id =
      point &&
      land?.features.find((f) => geoContains(f, point))?.properties?.code;
    return catalog.countries[id] ? id : "";
  }
  return (
    <div className={hero ? "planet celestial" : "planet"}>
      {hero && (
        <svg
          viewBox="-350 -350 700 700"
          className="bezel"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
        >
          <circle r="328" opacity=".55" />
          <circle r="342" opacity=".3" />
          {Array.from({ length: 180 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 2 + ")"}
              d={
                i % 15 === 0
                  ? "M0 320V349"
                  : i % 5 === 0
                    ? "M0 330V341"
                    : "M0 334V338"
              }
            />
          ))}
        </svg>
      )}
      {hero && land && (
        <svg
          className="routes"
          aria-hidden="true"
          viewBox="0 0 700 700"
          fill="none"
        >
          <defs>
            <clipPath id="edge">
              <circle cx="350" cy="350" r={316 * zoom} />
            </clipPath>
          </defs>
          <g clipPath="url(#edge)">
            {visible.map(([x, y], i) => {
              const [u, v] = visible[(i + 3) % visible.length];
              const d = [
                "M",
                x,
                y,
                "Q",
                (x + u) / 2,
                (y + v) / 2 - Math.hypot(x - u, y - v) * 0.32,
                u,
                v,
              ].join(" ");
              return (
                <g key={i}>
                  <path
                    d={d}
                    stroke="#fff1c6"
                    opacity=".58"
                    strokeWidth="1.2"
                  />
                  <path
                    className="pulse"
                    d={d}
                    stroke="#fff7da"
                    pathLength="100"
                    strokeDasharray="4 96"
                    strokeWidth="2"
                    style={{ animationDelay: -i * 0.81 + "s" }}
                  />
                  <circle cx={x} cy={y} r="7" fill="#f9d38b" opacity=".26" />
                  <circle cx={x} cy={y} r="3" fill="#fff4bd" />
                </g>
              );
            })}
          </g>
        </svg>
      )}
      <canvas
        ref={canvas}
        width="1050"
        height="1050"
        aria-label="Country map. Drag or use arrow keys to turn. Enter selects the centre. Country menu in Explore."
        role="img"
        tabIndex={0}
        onKeyDown={(e) => {
          const step = 5 / zoom;
          if (e.key === "Enter") {
            const id = land?.features.find((f) => geoContains(f, [lon, lat]))
              ?.properties?.code;
            if (catalog.countries[id]) pick(id);
          } else if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            rotate([
              lon +
                (e.key === "ArrowRight"
                  ? step
                  : e.key === "ArrowLeft"
                    ? -step
                    : 0),
              clamp(
                lat +
                  (e.key === "ArrowUp"
                    ? step
                    : e.key === "ArrowDown"
                      ? -step
                      : 0),
                -89,
                89,
              ),
            ]);
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [e.clientX, e.clientY, lon, lat];
          setHover("");
        }}
        onPointerMove={(e) => {
          if (!drag.current.length) {
            setHover(hit(e));
            return;
          }
          const [x, y, a, b] = drag.current,
            k = 130 / e.currentTarget.clientWidth / zoom;
          rotate([
            a - (e.clientX - x) * k,
            clamp(b + (e.clientY - y) * k, -89, 89),
          ]);
        }}
        onPointerLeave={() => setHover("")}
        onPointerCancel={() => (drag.current = [])}
        onPointerUp={(e) => {
          const [x, y] = drag.current;
          drag.current = [];
          if (Math.hypot(e.clientX - x, e.clientY - y) < 6) {
            const id = hit(e);
            if (id) pick(id);
          }
        }}
      />
      <div className="zoom">
        <button
          aria-label="Zoom in"
          onClick={() => scale(clamp(zoom + 0.4, 1, 5))}
        >
          +
        </button>
        <button
          aria-label="Zoom out"
          onClick={() => scale(clamp(zoom - 0.4, 1, 5))}
        >
          −
        </button>
      </div>
      <small>
        {error
          ? "Map unavailable · use country menu"
          : hover
            ? catalog.countries[hover].name +
              " · " +
              fmt(data[hover]?.[year - 1960]) +
              (hero && data[hover]?.[year - 1960] != null ? "%" : "")
            : hero
              ? "Internet use · " + year + " / Illustrative arcs"
              : "Drag to rotate · Select a country"}
      </small>
      {!hero && (
        <div className="key">
          {values.length ? (
            <>
              Low{" "}
              {stops.map((c, i) => (
                <span
                  key={c}
                  style={{ background: c }}
                  title={i ? "Above " + fmt(breaks[i - 1]) : "Lowest fifth"}
                />
              ))}{" "}
              High · annual fifths
            </>
          ) : (
            "No observations"
          )}{" "}
          · Grey missing · Gold selected
        </div>
      )}
    </div>
  );
}
