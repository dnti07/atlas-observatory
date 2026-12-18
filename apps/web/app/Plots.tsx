import { useMemo, useState } from "react";
import { type Catalog, type Data, fmt, years } from "./core";
import { axis, domain, paired, type Ranked, short, trace } from "./analysis";
import { labels, units } from "./stories";

type Scene = {
  catalog: Catalog;
  id: string;
  year: number;
  ids: string[];
  choose: (s: string) => void;
};
type Layer = { data: Data; metric: number };
const palette = [
  "#9bd7d7",
  "#eca981",
  "#c8b8ff",
  "#86b6ed",
  "#cbdf9a",
  "#faadb6",
  "#dcc797",
];
const region = (c: Catalog, id: string) => c.countries[id].region.trim();
const pinpoint = (
  id: string,
  c: Catalog,
  metric: number,
  v: number | null | undefined,
) =>
  c.countries[id].name +
  " · " +
  labels[metric] +
  " " +
  fmt(v) +
  " " +
  units[metric];

export function Relations({
  catalog,
  id,
  year,
  ids,
  choose,
  horizontal,
  vertical,
  first,
  last,
  log,
}: Scene & {
  horizontal: Layer;
  vertical: Layer;
  first: number;
  last: number;
  log: boolean;
}) {
  const [preview, inspect] = useState("");
  const { metric: x, data: a } = horizontal,
    { metric: y, data: b } = vertical;
  const regions = useMemo(
    () =>
      Array.from(
        new Set(
          Object.keys(catalog.countries)
            .filter((k) => k !== "WLD")
            .map((k) => region(catalog, k)),
        ),
      ).sort(),
    [catalog],
  );
  const xRange = useMemo(
    () => domain(a, ids, first, last),
    [a, ids, first, last],
  );
  const yRange = useMemo(
    () => domain(b, ids, first, last),
    [b, ids, first, last],
  );
  if (!xRange || !yRange) return <p>No observations for this selection.</p>;
  const X = axis(xRange, log),
    Y = axis(yRange, false);
  const left = (v: number) => X.at(v) * 100,
    top = (v: number) => (1 - Y.at(v)) * 100;
  const point = (key: string, yr: number): [number, number] | null => {
    const values = paired(a, b, key, yr);
    return values ? [left(values[0]), top(values[1])] : null;
  };
  const trail = trace(
    years.filter((t) => t >= first && t <= year).map((t) => point(id, t)),
  );
  const active =
    preview && ids.includes(preview) && point(preview, year) ? preview : id;
  const count = ids.filter((k) => point(k, year)).length;
  return (
    <>
      <div className="duet">
        <div className="chartCaption">
          <span>
            ↑ {labels[y]} · {units[y]}
          </span>
          <span>
            {count} of {ids.length} paired
          </span>
        </div>
        <div className="scatter" onPointerLeave={() => inspect("")}>
          <div className="ghostYear" aria-hidden="true">
            {year}
          </div>
          {Y.ticks.map((t) => (
            <div key={t} className="tickY" style={{ top: top(t) + "%" }}>
              <span>{short(t)}</span>
            </div>
          ))}
          {X.ticks.map((t) => (
            <div key={t} className="tickX" style={{ left: left(t) + "%" }}>
              <span>{short(t)}</span>
            </div>
          ))}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d={trail}
              vectorEffect="non-scaling-stroke"
              stroke="#f7db9c"
              fill="none"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
          {ids.map((k) => {
            const p = point(k, year);
            if (!p) return null;
            const here = id === k;
            return (
              <button
                key={k}
                className={"starPoint" + (here ? " pinned" : "")}
                tabIndex={-1}
                aria-label={"Trace " + catalog.countries[k].name}
                aria-pressed={here}
                style={{
                  left: p[0] + "%",
                  top: p[1] + "%",
                  color: here
                    ? "#ffdf96"
                    : palette[regions.indexOf(region(catalog, k))],
                }}
                onClick={() => choose(k)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") inspect(k);
                }}
                onPointerLeave={() => inspect("")}
              />
            );
          })}
        </div>
        <div className="xlabel">
          {labels[x]} · {units[x]}
          {X.log ? " · log scale" : ""} →
        </div>
      </div>
      <div className="sideFigure" aria-live="off">
        <small>
          {active === id ? "SELECTED" : "IN VIEW"} · {year}
        </small>
        <h3>{catalog.countries[active].name}</h3>
        {[
          [x, a],
          [y, b],
        ].map(([metric, data]) => {
          const i = metric as number;
          return (
            <div className="sideStat" key={i}>
              <span>{labels[i]}</span>
              <strong>{fmt((data as Data)[active]?.[year - 1960])}</strong>
              <span>{units[i]}</span>
            </div>
          );
        })}
        <p>
          {point(active, year)
            ? "Each dot represents one economy. Select a dot to follow its path."
            : "A point needs both measures for this year. Try a different year."}
        </p>
      </div>
      <div className="regionKey">
        {regions.map(
          (name, i) =>
            ids.some((k) => region(catalog, k) === name) && (
              <span key={name}>
                <i style={{ background: palette[i] }} />
                {name}
              </span>
            ),
        )}
      </div>
    </>
  );
}

export function Ranking({
  catalog,
  ids,
  id,
  choose,
  year,
  data,
  metric,
  ascending,
  all,
}: Scene & Layer & { ascending: boolean; all: Ranked[] }) {
  const shown = all.slice(0, 10),
    focus = all.find((p) => p.id === id);
  const ceiling = useMemo(
    () => domain(data, ids, 1960, 2025)?.max || 1,
    [data, ids],
  );
  const ties = shown.length === 10 && all[10]?.rank === shown[9].rank;
  return (
    <>
      <div className="races">
        <div className="chartCaption">
          <span>
            {labels[metric]} · {units[metric]}
          </span>
          <span>{year}</span>
        </div>
        <div className="raceRows">
          {!shown.length && <p>No reports for this year and region.</p>}
          {shown.map(({ id: k, value, rank }, i) => (
            <button
              className="barRow"
              key={k}
              style={{ transform: "translateY(" + 100 * i + "%)" }}
              onClick={() => choose(k)}
              aria-pressed={id === k}
              title={pinpoint(k, catalog, metric, value)}
            >
              <span>{String(rank).padStart(2, "0")}</span>
              <span>{catalog.countries[k].name}</span>
              <i>
                <b style={{ transform: "scaleX(" + value / ceiling + ")" }} />
              </i>
              <strong>{short(value)}</strong>
            </button>
          ))}
        </div>
        <div className="chartCaption">
          <span>0</span>
          <span>Fixed scale · {short(ceiling)}</span>
        </div>
      </div>
      <div className="sideFigure">
        <small>
          {year} · {ascending ? "LOWEST" : "HIGHEST"} FIRST
        </small>
        <h3>{catalog.countries[id].name}</h3>
        <div className="sideStat">
          <span>Position</span>
          <strong>{focus ? "#" + focus.rank : "Unranked"}</strong>
          <span>
            {all.length} of {ids.length} reporting economies
          </span>
        </div>
        <div className="sideStat">
          <strong>{fmt(focus?.value)}</strong>
          <span>{units[metric]}</span>
        </div>
        <p>
          Only reporting economies enter the order. Equal values share a rank.{" "}
          {ties ? "Additional ties at the cut-off appear in the table." : ""}
        </p>
      </div>
    </>
  );
}

const ages = ["Ages 0–14", "Ages 15–64", "Ages 65+"];
const ageColors = ["#83cdd4", "#8497c0", "#f0ca82"];
const ticks = Array.from({ length: 100 }, (_, i) => {
  const a = (i / 100) * 2 * Math.PI,
    l = i % 5 === 0 ? 111 : 115;
  return (
    "M" +
    (Math.sin(a) * l).toFixed(2) +
    " " +
    (Math.cos(a) * l).toFixed(2) +
    "L" +
    (Math.sin(a) * 119).toFixed(2) +
    " " +
    (Math.cos(a) * 119).toFixed(2)
  );
}).join("");
export function AgeDial({
  name,
  values,
}: {
  name: string;
  values: (number | null)[];
}) {
  const total = values.reduce<number>((sum, v) => sum + (v ?? 0), 0);
  const complete = values.every((v) => v != null) && total > 0;
  const shares = values.map((v) => (complete ? (100 * (v ?? 0)) / total : 0));
  return (
    <div className="ageDial">
      <h3>{name}</h3>
      <div className="dialFace">
        <svg viewBox="-122 -122 244 244" aria-hidden="true" fill="none">
          <path d={ticks} stroke="#b99f74" strokeWidth=".9" />
          <circle r="72" stroke="#a4b0bd60" strokeWidth=".6" />
          <circle r="92" stroke="#34404c" strokeWidth="28" />
          <g transform="rotate(-90)">
            {shares.map((v, i) => (
              <circle
                key={i}
                r="92"
                pathLength="100"
                strokeWidth="28"
                stroke={ageColors[i]}
                strokeDasharray={v + " " + (100 - v)}
                strokeDashoffset={
                  -shares.slice(0, i).reduce((a, b) => a + b, 0)
                }
              />
            ))}
          </g>
        </svg>
        <div>
          <strong>{values[2] == null ? "—" : fmt(values[2]) + "%"}</strong>
          <span>Ages 65+</span>
        </div>
      </div>
      <div className="ageLegend">
        {ages.map((label, i) => (
          <span key={i}>
            <i style={{ background: ageColors[i] }} />
            {label}
            <b>{values[i] == null ? "No data" : fmt(values[i]) + "%"}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
