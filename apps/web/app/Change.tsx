import { useEffect, useMemo, useRef, useState } from "react";
import { Catalog, Data, fmt, years } from "./core";
import {
  changeCSV,
  changeLink,
  changeUnit,
  compareEnds,
  Comparison,
  readSelection,
  Selection,
} from "./change";
import { labels, units, limits } from "./stories";
import { short, trace, axis } from "./analysis";
import { advisory, researchCode } from "./quality";
import { useResource } from "./resources";
import { usePause } from "./MotionControl";
import Source from "./Source";
import "./change.css";

const gold = "#f2cf8b",
  ice = "#a0dfe7",
  paper = "#f8f3e7",
  muted = "#b5c9d6";
const signed = (n: number | null) =>
  n == null ? "No comparison" : (n > 0 ? "+" : "") + fmt(n);
type Row = Comparison[number];
const value = (o: Row["observations"][number]) =>
  o.state === "flagged" ? "Flagged" : fmt(o.value);

function HistoryLine({
  row,
  top,
  through,
}: {
  row: Row;
  top: number;
  through: number;
}) {
  const series = row.observations;
  const pts = series.map<[number, number] | null>(({ value: v, year }, i) =>
    v == null || year > through
      ? null
      : [46 + (i * 380) / (series.length - 1), 121 - (v / top) * 100],
  );
  return (
    <svg
      viewBox="0 0 440 150"
      width="440"
      height="150"
      aria-hidden="true"
      className="pastLine"
    >
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <line
            x1="46"
            x2="426"
            y1={121 - 100 * t}
            y2={121 - 100 * t}
            stroke="#476072"
            strokeDasharray={t === 0 ? "none" : "2 4"}
          />
          <text
            x="37"
            y={125 - 100 * t}
            fontFamily="monospace"
            fill={muted}
            fontSize="11"
            textAnchor="end"
          >
            {short(t * top)}
          </text>
        </g>
      ))}
      <path
        d={trace(pts)}
        fill="none"
        strokeWidth="2.1"
        stroke={ice}
        strokeLinejoin="round"
      />
      {pts.map((p, i) => {
        if (!p) return null;
        const endpoint = i === 0 || series[i].year === through;
        return (
          <circle
            key={i}
            cx={p[0]}
            cy={p[1]}
            r={endpoint ? 4.8 : 2.1}
            fill={endpoint ? gold : ice}
            stroke={endpoint ? "#0a1724" : "none"}
          />
        );
      })}
      <g fill={muted} fontFamily="monospace" fontSize="12">
        <text x="46" y="144">
          {series[0].year}
        </text>
        <text x="426" textAnchor="end" y="144">
          {series.at(-1)!.year}
        </text>
      </g>
    </svg>
  );
}

function save(content: string, type: string, name: string) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export default function Change({
  catalog: c,
  query,
}: {
  catalog: Catalog;
  query: string;
}) {
  const initial = readSelection(c, query);
  const [s, set] = useState<Selection>(initial ?? readSelection(c, "")!);
  const [message, note] = useState(""),
    [fallback, show] = useState(false);
  const [playing, play] = useState(false),
    [cursor, seek] = useState(s.to);
  const exportRef = useRef<SVGSVGElement>(null);
  const { places, index, from, to } = s,
    m = c.indicators[index];
  const { value: data, failed } = useResource<Data>("data/" + m.code);
  const rows = useMemo(
    () => (data ? compareEnds(c, data, s) : []),
    [c, data, s],
  );
  const peak = Math.max(
    0,
    ...rows.flatMap((r) => r.observations.map((o) => o.value ?? 0)),
  );
  const top = axis({ min: 0, max: peak }, false).ticks.at(-1)!;
  const ids = useMemo(
    () =>
      Object.keys(c.countries).sort((a, b) =>
        c.countries[a].name.localeCompare(c.countries[b].name, "en"),
      ),
    [c],
  );
  const candidates = years.filter((y) => y >= m.first && y <= m.last);
  const scale = changeUnit(index),
    suffix = scale === "percentage points" ? "pp" : scale;
  const href = changeLink(m.code, places, from, to);
  const permalink = new URL(href, location.href).href;
  const name = "ATLAS-" + m.code + "-" + from + "-" + to;
  usePause(play);
  useEffect(() => {
    if (!playing) return;
    if (cursor >= to) {
      play(false);
      return;
    }
    const timer = window.setTimeout(
      () => seek(cursor + 1),
      Math.max(150, Math.min(650, 7200 / (to - from))),
    );
    return () => window.clearTimeout(timer);
  }, [cursor, playing, from, to]);
  function edit(next: Selection) {
    show(false);
    note("");
    play(false);
    seek(next.to);
    set(next);
    history.replaceState(
      history.state,
      "",
      changeLink(
        c.indicators[next.index].code,
        next.places,
        next.from,
        next.to,
      ),
    );
  }
  function switchMetric(i: number) {
    const metric = c.indicators[i];
    const first = Math.max(metric.first, from),
      last = Math.min(metric.last, to);
    edit({
      ...s,
      index: i,
      from: first < last ? first : metric.first,
      to: first < last ? last : metric.last,
    });
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(permalink);
      note("Link copied");
    } catch {
      show(true);
      note("Copy the link below.");
    }
  }
  const through = Math.min(cursor, to);
  const complete = rows.filter((r) => r.delta != null).length;
  const fileHeight = 240 + Math.ceil(places.length / 2) * 285;
  if (!initial)
    return (
      <section>
        <h1>Check this comparison</h1>
        <p>
          The link needs a known indicator, distinct places and two ordered
          years within the series.
        </p>
        <a href="#Change">Open the default comparison →</a>
      </section>
    );
  return (
    <section className="change">
      <small>VISUAL STUDIES &nbsp; / &nbsp; TWO YEARS</small>
      <div className="changeTitle">
        <h1>
          Then <em>&amp; now.</em>
        </h1>
        <p>
          Choose a measure and two years. Follow up to four places on the same
          scale.
        </p>
      </div>
      <div className="changeControls">
        <label>
          Measure
          <select
            aria-label="Change measure"
            value={index}
            onChange={(e) => switchMetric(+e.target.value)}
          >
            {labels.map((label, i) => (
              <option value={i} key={label}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          From
          <select
            aria-label="From year"
            value={from}
            onChange={(e) => edit({ ...s, from: +e.target.value })}
          >
            {candidates
              .filter((y) => y < to)
              .map((y) => (
                <option key={y}>{y}</option>
              ))}
          </select>
        </label>
        <label>
          To
          <select
            aria-label="To year"
            value={to}
            onChange={(e) => edit({ ...s, to: +e.target.value })}
          >
            {candidates
              .filter((y) => y > from)
              .map((y) => (
                <option key={y}>{y}</option>
              ))}
          </select>
        </label>
        <div className="row">
          {places.length > 1 && (
            <button onClick={() => edit({ ...s, places: places.slice(0, -1) })}>
              Remove last
            </button>
          )}
          {places.length < 4 && (
            <button
              onClick={() =>
                edit({
                  ...s,
                  places: [
                    ...places,
                    ["WLD", "IND", "BRA", "JPN", "USA"].find(
                      (k) => !places.includes(k),
                    )!,
                  ],
                })
              }
            >
              + Add place
            </button>
          )}
        </div>
      </div>
      {m.code === researchCode && (
        <aside className="advisory">{advisory}</aside>
      )}
      {failed ? (
        <p role="alert">
          This series could not load.{" "}
          <button onClick={() => location.reload()}>Retry</button>
        </p>
      ) : !data ? (
        <p role="status">Loading observations…</p>
      ) : (
        <>
          <div className="changeSheet">
            <div className="changeTop">
              <div>
                <h2>{labels[index]}</h2>
                <span>
                  {units[index]} · {from}–{to}
                </span>
              </div>
              <div className="changePlayer">
                <strong>{through}</strong>
                <button
                  onClick={() => {
                    if (through === to) seek(from);
                    play(!playing);
                  }}
                >
                  {playing ? "Pause" : through === to ? "Play years" : "Resume"}
                </button>
                {through !== to && (
                  <button
                    onClick={() => {
                      play(false);
                      seek(to);
                    }}
                  >
                    Show end
                  </button>
                )}
              </div>
            </div>
            <div className="changeGrid">
              {rows.map((r, i) => {
                const start = r.observations[0],
                  end = r.observations[through - from];
                const delta =
                  start.value == null || end.value == null
                    ? null
                    : end.value - start.value;
                return (
                  <section className="changePlace" key={i}>
                    <select
                      aria-label={"Comparison place " + (i + 1)}
                      value={r.id}
                      onChange={(e) =>
                        edit({
                          ...s,
                          places: places.map((k, j) =>
                            i === j ? e.target.value : k,
                          ),
                        })
                      }
                    >
                      {ids.map((k) => (
                        <option
                          key={k}
                          value={k}
                          disabled={k !== r.id && places.includes(k)}
                        >
                          {c.countries[k].name}
                        </option>
                      ))}
                    </select>
                    <div className="endpoints">
                      <span>
                        {from} &nbsp; {value(start)}
                      </span>
                      <span>
                        {through} &nbsp; {value(end)}
                      </span>
                    </div>
                    <HistoryLine row={r} top={top} through={through} />
                    <div className="changeDelta">
                      <b>
                        {through === from ? "Starting year" : signed(delta)}
                      </b>{" "}
                      {through !== from && delta != null ? suffix : ""}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
          <div className="changeInfo">
            <p>
              {complete} of {rows.length} places have both endpoints. Changes
              use unrounded values.{" "}
              {suffix === "pp"
                ? "A change in a percentage is shown in percentage points (pp). "
                : ""}
              Gaps mark missing or withheld observations. Links and downloads
              cover the full selected period.
            </p>
            <div className="row">
              <button onClick={copy}>Copy link</button>
              <button
                onClick={() => {
                  if (exportRef.current)
                    save(
                      new XMLSerializer().serializeToString(exportRef.current),
                      "image/svg+xml",
                      name + ".svg",
                    );
                }}
              >
                Save chart ↓
              </button>
              <button
                onClick={() =>
                  save(
                    changeCSV(c, rows, s),
                    "text/csv;charset=utf-8",
                    name + ".csv",
                  )
                }
              >
                Save CSV ↓
              </button>
            </div>
          </div>
          <div role="status">{message}</div>
          {fallback && (
            <input
              className="copyUrl"
              aria-label="Comparison link"
              value={permalink}
              readOnly
              onFocus={(e) => e.target.select()}
            />
          )}
          <details>
            <summary>All years and exact values</summary>
            <div
              className="scroll"
              tabIndex={0}
              role="region"
              aria-label="Annual values"
            >
              <table>
                <thead>
                  <tr>
                    <th>Year</th>
                    {rows.map((r) => (
                      <th key={r.id}>{r.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows[0].observations.map(({ year }, j) => (
                    <tr key={year}>
                      <th>{year}</th>
                      {rows.map((r) => {
                        const o = r.observations[j];
                        return <td key={r.id}>{o.value ?? o.state}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <div hidden>
            <svg
              ref={exportRef}
              xmlns="http://www.w3.org/2000/svg"
              width="1120"
              height={fileHeight}
              viewBox={"0 0 1120 " + fileHeight}
              fontFamily="Georgia,serif"
              fill={paper}
            >
              <title>
                {labels[index]} · {from}–{to} · ATLAS
              </title>
              <desc>
                {limits[index]} Missing and flagged values leave gaps.
                Differences are calculated before rounding.
              </desc>
              <rect width="1120" height={fileHeight} fill="#0a1724" />
              <text
                x="48"
                y="49"
                fontSize="16"
                fontFamily="monospace"
                fill={gold}
              >
                A T L A S / CONNECTED WORLD
              </text>
              <text x="48" y="99" fontSize="38">
                {labels[index]} · {from}–{to}
              </text>
              <text
                x="48"
                y="129"
                fontFamily="monospace"
                fontSize="15"
                fill={muted}
              >
                {units[index]} · Change in {scale}
              </text>
              {rows.map((r, i) => (
                <g
                  key={r.id}
                  transform={
                    "translate(" +
                    (48 + 525 * (i % 2)) +
                    " " +
                    (162 + Math.floor(i / 2) * 285) +
                    ")"
                  }
                >
                  <path d="M0 0 H496" stroke="#496175" />
                  <text y="34" fontSize={r.name.length > 32 ? 18 : 25}>
                    {r.name}
                  </text>
                  <text
                    y="62"
                    fontFamily="monospace"
                    fontSize="15"
                    fill={muted}
                  >
                    {from} · {value(r.observations[0])} → {to} ·{" "}
                    {value(r.observations.at(-1)!)}
                  </text>
                  <g transform="translate(0 70)">
                    <HistoryLine row={r} top={top} through={to} />
                  </g>
                  <text y="252" fontSize="19" fill={gold}>
                    {signed(r.delta)} {r.delta != null ? scale : ""}
                  </text>
                </g>
              ))}
              <g fontFamily="monospace" fontSize="14" fill={muted}>
                <text x="48" y={fileHeight - 51}>
                  Source · World Bank WDI · {m.code} · {m.license} · retrieved{" "}
                  {c.retrieved} · ATLAS calculations
                </text>
                <text x="48" y={fileHeight - 28}>
                  data.worldbank.org/indicator/{m.code} · Gaps indicate missing
                  or flagged values.
                </text>
              </g>
            </svg>
          </div>
        </>
      )}
      <Source catalog={c} index={index} />
    </section>
  );
}
