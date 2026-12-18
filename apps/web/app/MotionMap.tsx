import { usePause } from "./MotionControl";
import { useEffect, useMemo, useState } from "react";
import { type Catalog, type Data, fmt } from "./core";
import {
  labels,
  limits,
  mapLayers as layers,
  storyMetrics,
  units,
} from "./stories";
import Source from "./Source";
import { useResource } from "./resources";
import "./motionMap.css";

type Plate = { frame: string; grid: string; points: Record<string, number[]> };

const tones = [
  "#516884",
  "#6999ad",
  "#87beb9",
  "#c4d196",
  "#e5b467",
  "#fff0b4",
];
const percent = (v: number | null | undefined) =>
  v == null ? "No data" : fmt(v) + "%";
function ink(v: number | null | undefined) {
  if (v == null) return "#4a464c";
  const t = Math.min(5, Math.max(0, v / 20)),
    i = Math.min(4, Math.floor(t));
  const channel = (k: number, o: number) =>
    parseInt(tones[k].slice(o, o + 2), 16);
  return (
    "rgb(" +
    [1, 3, 5]
      .map((o) =>
        Math.round(channel(i, o) * (1 - t + i) + channel(i + 1, o) * (t - i)),
      )
      .join(",") +
    ")"
  );
}
const position = (point: number) => [
  (point % 220) * 5 + 2.5,
  Math.floor(point / 220) * 5 + 2.5,
];
function engrave({ points }: Plate) {
  return Object.entries(points).map(([id, indices]) => {
    const xy = indices.map(position);
    const centre = xy.reduce(
      ([x, y], [a, b]) => [x + a / xy.length, y + b / xy.length],
      [0, 0],
    );
    const dist = ([x, y]: number[]) => Math.hypot(x - centre[0], y - centre[1]);
    const [x, y] = xy.reduce((a, b) => (dist(a) < dist(b) ? a : b));
    return {
      id,
      x,
      y,
      d: xy.map(([x, y]) => "M" + x + " " + y + "h.01").join(""),
    };
  });
}
export default function MotionMap({
  catalog,
  data,
  index,
  layer,
  open,
}: {
  catalog: Catalog;
  data?: Data;
  index: number;
  layer: (n: number) => void;
  open: (id: string, year: number) => void;
}) {
  const plate = useResource<Plate>("api/v2/dots");
  const atlas = plate.value;
  const shapes = useMemo(() => (atlas ? engrave(atlas) : []), [atlas]);
  const places = useMemo(
    () =>
      Object.keys(catalog.countries)
        .filter((id) => id !== "WLD")
        .sort((a, b) =>
          catalog.countries[a].name.localeCompare(
            catalog.countries[b].name,
            "en",
          ),
        ),
    [catalog],
  );
  const cells = useMemo(() => {
    const codes: string[] = [];
    if (atlas)
      for (const [id, points] of Object.entries(atlas.points))
        if (id !== "other") points.forEach((p) => (codes[p] = id));
    return codes;
  }, [atlas]);
  function territory(e: React.MouseEvent<SVGSVGElement>) {
    const m = e.currentTarget.getScreenCTM();
    if (!m) return "";
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      m.inverse(),
    );
    if (x < 0 || x >= 1100 || y < 0 || y >= 560) return "";
    return cells[Math.floor(x / 5) + Math.floor(y / 5) * 220] || "";
  }
  const [place, select] = useState("IND");
  const [year, seek] = useState(2022);
  const [initial, start] = useState(true);
  const [playing, play] = useState(false);
  const [preview, inspect] = useState("");
  const [delay, speed] = useState(700);
  const { first, last } = catalog.indicators[index];
  const focus = preview || place;
  const pin = shapes.find((s) => s.id === focus);
  const placeName = catalog.countries[focus].name;
  const value = (id: string) => data?.[id]?.[year - 1960];
  const reported = places.filter((id) => value(id) != null).length;
  useEffect(() => {
    if (!playing || !data || !atlas) return;
    if (year >= last) {
      play(false);
      return;
    }
    const tick = window.setTimeout(() => seek(year + 1), delay);
    return () => clearTimeout(tick);
  }, [playing, year, last, delay, data, atlas]);
  usePause(play);
  function scrub(y: number) {
    play(false);
    start(false);
    seek(y);
  }
  function toggle() {
    if (initial || year === last) seek(first);
    start(false);
    play(!playing);
  }
  return (
    <section className="timeMap">
      <div className="mapHead">
        <div>
          <small>ATLAS &nbsp; / &nbsp; TIME LAPSE</small>
          <h1>
            A world <em>in motion.</em>
          </h1>
        </div>
        <label>
          Measure
          <select
            aria-label="Map measure"
            value={index}
            onChange={(e) => {
              const i = +e.target.value,
                m = catalog.indicators[i];
              scrub(Math.max(m.first, Math.min(year, m.last)));
              layer(i);
              start(true);
            }}
          >
            {layers.map((i) => (
              <option key={i} value={i}>
                {labels[i]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mapPaper">
        <div className="readings">
          <strong>{year}</strong>
          <div>
            World<b>{data ? percent(value("WLD")) : "…"}</b>
          </div>
          <div>
            {placeName}
            <b>{data ? percent(value(focus)) : "…"}</b>
          </div>
        </div>
        {plate.failed ? (
          <p role="alert">
            The map failed to load.{" "}
            <button onClick={() => location.reload()}>Retry</button>
          </p>
        ) : (
          <svg
            viewBox="0 0 1100 560"
            role="img"
            aria-label={
              labels[index] +
              ", " +
              year +
              ". Select a place below for its value."
            }
            className="dotMap"
            onClick={(e) => {
              const code = territory(e);
              if (code) select(code);
              inspect("");
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") inspect(territory(e));
            }}
            onPointerLeave={() => inspect("")}
          >
            {atlas && (
              <>
                <path d={atlas.frame} fill="none" stroke="#e7ce973b" />
                <path d={atlas.grid} fill="none" stroke="#deebff1c" />
                <g fill="none" strokeWidth="3.9" strokeLinecap="round">
                  {shapes.map(({ id, d }) => (
                    <path
                      key={id}
                      className={id === "other" ? "" : "territory"}
                      data-code={id}
                      d={d}
                      stroke={ink(value(id))}
                    />
                  ))}
                </g>
                {pin && (
                  <g
                    className="target"
                    transform={"translate(" + pin.x + " " + pin.y + ")"}
                    pointerEvents="none"
                  >
                    <circle
                      r="14"
                      stroke="#0b1017"
                      strokeWidth="4"
                      fill="none"
                    />
                    <circle r="14" fill="none" stroke="white" strokeWidth="2" />
                    <circle
                      key={focus}
                      r="14"
                      fill="none"
                      stroke="white"
                      className="ping"
                    />
                    <circle r="3.5" fill="white" stroke="#111" />
                  </g>
                )}
              </>
            )}
          </svg>
        )}
        <div className="inkKey">
          <span>0%</span>
          <div
            className="ramp"
            style={{
              background: "linear-gradient(to right," + tones.join(",") + ")",
            }}
          />{" "}
          <span>100%</span> <i style={{ background: ink(null) }} /> No data
        </div>
        <div className="reel">
          <button disabled={!data || !atlas} onClick={toggle}>
            {playing
              ? "Pause"
              : initial
                ? "Play from " + first
                : year === last
                  ? "Replay"
                  : "Play"}
          </button>
          <label>
            {first}
            <input
              aria-label="Map year"
              type="range"
              min={first}
              max={last}
              value={year}
              onChange={(e) => scrub(+e.target.value)}
            />
            {last}
          </label>
          <select
            aria-label="Playback speed"
            value={delay}
            onChange={(e) => speed(+e.target.value)}
          >
            <option value={1400}>½×</option>
            <option value={700}>1×</option>
            <option value={350}>2×</option>
          </select>
        </div>
      </div>
      <div className="mapBelow">
        <div>
          <small>
            {data ? reported : "…"} OF {places.length} ECONOMIES REPORTING
            &nbsp; / &nbsp; {year}
          </small>
          <p>
            Each dot shows the national value for {labels[index].toLowerCase()}{" "}
            ({units[index]}). More dots mean more space on the map. Grey marks
            missing values or unmatched boundaries. {limits[index]}
          </p>
          {storyMetrics.includes(index) && (
            <a href={"#Story" + storyMetrics.indexOf(index)}>
              Read the field note ↗
            </a>
          )}
        </div>
        <div>
          <label>
            Tap a territory or choose a place
            <select
              value={place}
              aria-label="Map place"
              onChange={(e) => {
                select(e.target.value);
                inspect("");
              }}
            >
              {places.map((id) => (
                <option value={id} key={id}>
                  {catalog.countries[id].name}
                </option>
              ))}
            </select>
          </label>
          {!shapes.some((s) => s.id === place) && atlas && (
            <p>
              This place has no dot at this scale. Its series is still
              available.
            </p>
          )}
          <button onClick={() => open(place, year)}>
            Explore {catalog.countries[place].name} in {year} ↗
          </button>
        </div>
      </div>
      <Source index={index} catalog={catalog} />
    </section>
  );
}
