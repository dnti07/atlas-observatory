import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { geoOrthographic, geoDistance, geoPath } from "d3-geo";
import { Catalog, Data, fmt } from "./core";
import { draw, getGlobe, type Geography, stops, bands } from "./globeDraw";
import { allowMotion } from "./MotionControl";
const bezel = Array.from({ length: 180 }, (_, i) => {
  const a = (i * Math.PI) / 90;
  const polar = (r: number) =>
    [Math.sin(a) * r, Math.cos(a) * r].map((v) => v.toFixed(1)).join(" ");
  const lengths =
    i % 15 === 0 ? [320, 349] : i % 5 === 0 ? [330, 341] : [334, 338];
  return "M" + polar(lengths[0]) + "L" + polar(lengths[1]);
}).join("");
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
  const [land, setLand] = useState<Geography>();
  const [error, setError] = useState(false);
  const [view, update] = useState([44, 24, 1]);
  const [moving, move] = useState(false);
  const [hover, setHover] = useState("");
  const drag = useRef<number[]>([]);
  const task = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const [lon, lat, zoom] = view;
  const projection = geoOrthographic()
    .translate([350, 350])
    .scale(316 * zoom)
    .rotate([-lon, -lat]);
  const { colors, breaks } = useMemo(
    () => bands(data, year, hero),
    [data, year, hero],
  );
  function stop() {
    cancelAnimationFrame(task.current);
    move(false);
  }
  function glide(to: number[], duration: number) {
    stop();
    setHover("");
    if (!allowMotion() || !land || duration === 0) {
      update(to);
      return;
    }
    const start = performance.now();
    const diff = to.map((n, i) => n - view[i]);
    // Take the shorter route across the antimeridian.
    diff[0] = (((diff[0] % 360) + 540) % 360) - 180;
    move(true);
    function step(t: number) {
      const f = Math.max(0, Math.min(1, (t - start) / duration));
      if (f === 1 || !allowMotion()) {
        move(false);
        update(to);
        return;
      }
      update(view.map((v, i) => v + diff[i] * (1 - (1 - f) ** 3)));
      task.current = requestAnimationFrame(step);
    }
    task.current = requestAnimationFrame(step);
  }
  useEffect(() => {
    let current = true;
    getGlobe()
      .then((g) => {
        if (current) setLand(g);
      })
      .catch(() => {
        if (current) setError(true);
      });
    const observer = new IntersectionObserver(([entry]) => {
      if (root.current)
        root.current.classList.toggle("asleep", !entry.isIntersecting);
    });
    if (root.current) observer.observe(root.current);
    return () => {
      current = false;
      cancelAnimationFrame(task.current);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (active) {
      const c = catalog.countries[active];
      if (c.lon && c.lat) glide([+c.lon, +c.lat, zoom], 720);
    }
  }, [active, catalog]);
  useLayoutEffect(() => {
    if (land && canvas.current)
      draw(canvas.current, land, projection, colors, moving, active, hero);
  }, [land, view, moving, colors, active, hero]);
  const targetZoom = useRef(1);
  function magnify(by: number) {
    const next = (targetZoom.current = clamp(targetZoom.current + by, 1, 5));
    glide([lon, lat, next], 340);
  }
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
    [-118, 34],
    [-46, -23],
    [-99, 19],
    [-70, -33],
    [151, -34],
    [106, -6],
  ];
  // Stable endpoints fade at the horizon instead of reconnecting on rotation.
  const routes = hero
    ? cities.map((c) => {
        const point = c as [number, number];
        return [
          ...projection(point)!,
          clamp((Math.PI / 2 - geoDistance(point, [lon, lat])) * 8, 0, 1),
        ];
      })
    : [];
  const destinations = [
    3, 4, 7, 6, 2, 11, 5, 10, 12, 0, 1, 3, 13, 4, 1, 14, 18, 15, 17, 20, 9,
  ];
  const shape =
    hover && !moving
      ? land?.fine.find((f) => f.properties?.code === hover)
      : undefined;
  function hit(e: React.PointerEvent) {
    const box = e.currentTarget.getBoundingClientRect(),
      p: [number, number] = [
        ((e.clientX - box.left) * 700) / box.width,
        ((e.clientY - box.top) * 700) / box.height,
      ];
    if (Math.hypot(p[0] - 350, p[1] - 350) > 316 * zoom) return "";
    const point = projection.invert!(p);
    const id = point && land?.countryAt(point);
    return id && catalog.countries[id] ? id : "";
  }
  return (
    <div
      ref={root}
      data-moving={moving}
      className={hero ? "planet celestial" : "planet"}
    >
      {hero && (
        <div className="rim">
          <svg
            viewBox="-350 -350 700 700"
            className="bezel"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
          >
            <circle r="318.5" opacity=".7" />
            <circle r="328" opacity=".55" />
            <circle r="342" opacity=".3" />
            <path d={bezel} />
            <g className="needle">
              <path d="M0 -350L5 -337 0 -341 -5 -337Z" fill="currentColor" />
              <path d="M0 350L5 337 0 341 -5 337Z" />
            </g>
          </svg>
        </div>
      )}
      {shape && (
        <svg
          viewBox="0 0 700 700"
          aria-hidden="true"
          className="routes hoverShape"
        >
          <path
            d={geoPath(projection)(shape) ?? ""}
            fill="#e2ac56"
            fillOpacity=".92"
            stroke="#191916"
            strokeWidth=".6"
          />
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
              <circle cx="350" cy="350" r={Math.min(350, 316 * zoom)} />
            </clipPath>
          </defs>
          <g clipPath="url(#edge)">
            {routes.map(([x, y, opacity], i) => {
              if (!opacity) return null;
              const [u, v, fade] = routes[destinations[i]];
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
                <g key={i} opacity={opacity}>
                  <g opacity={fade}>
                    <path
                      d={d}
                      stroke="#ffe2ad"
                      opacity=".78"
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
                  </g>{" "}
                  <circle cx={x} cy={y} r="10" fill="#f9d38b" opacity=".23" />
                  <circle cx={x} cy={y} r="6" stroke="#ffeabe" opacity=".75" />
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
            const id = land?.countryAt([
              (((lon % 360) + 540) % 360) - 180,
              lat,
            ]);
            if (id && catalog.countries[id]) pick(id);
          } else if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            glide(
              [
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
                zoom,
              ],
              260,
            );
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary && e.pointerType) return;
          stop();
          targetZoom.current = zoom;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [
            e.clientX,
            e.clientY,
            lon,
            lat,
            e.clientX,
            e.clientY,
            e.timeStamp,
            0,
            0,
            e.pointerId,
          ];
          setHover("");
        }}
        onPointerMove={(e) => {
          if (!drag.current.length) {
            if (!moving && e.pointerType !== "touch") setHover(hit(e));
            return;
          }
          const d = drag.current;
          if (d[9] !== e.pointerId) return;
          const k = 130 / e.currentTarget.clientWidth / zoom;
          const dt = Math.max(8, e.timeStamp - d[6]);
          d[7] = clamp(((d[4] - e.clientX) * k) / dt, -0.35, 0.35);
          d[8] = clamp(((e.clientY - d[5]) * k) / dt, -0.25, 0.25);
          d[4] = e.clientX;
          d[5] = e.clientY;
          d[6] = e.timeStamp;
          if (!moving && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 5)
            return;
          move(true);
          update([
            d[2] - (e.clientX - d[0]) * k,
            clamp(d[3] + (e.clientY - d[1]) * k, -89, 89),
            zoom,
          ]);
        }}
        onPointerLeave={() => setHover("")}
        onPointerCancel={() => {
          drag.current = [];
          stop();
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d[9] !== e.pointerId) return;
          drag.current = [];
          stop();
          if (!moving && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 6) {
            const id = hit(e);
            if (id) pick(id);
          } else if (
            e.timeStamp - d[6] < 70 &&
            Math.hypot(d[7], d[8]) > 0.018
          ) {
            glide(
              [lon + d[7] * 110, clamp(lat + d[8] * 110, -89, 89), zoom],
              390,
            );
          }
        }}
      />
      {hero && (
        <a className="playFilm" href="#Motion">
          <svg viewBox="0 0 44 44" height="44" width="44" aria-hidden="true">
            <circle
              cx="22"
              cy="22"
              r="21"
              stroke="currentColor"
              fill="var(--bg)"
            />
            <path d="M18 15L29 22 18 29Z" fill="currentColor" />
          </svg>
          Time lapse
        </a>
      )}
      <div className="zoom">
        <button aria-label="Zoom in" onClick={() => magnify(0.4)}>
          +
        </button>
        <button aria-label="Zoom out" onClick={() => magnify(-0.4)}>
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
              ? "Drag to rotate · Select a country · Illustrative arcs"
              : "Drag to rotate · Select a country"}
      </small>
      {!hero && (
        <div className="key">
          {breaks.length ? (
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
