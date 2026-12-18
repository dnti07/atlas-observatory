import { usePause } from "./MotionControl";
import { useState, useEffect } from "react";
import { Catalog, Data, fmt, years, rows } from "./core";
export function Timeline({
  year,
  set,
}: {
  year: number;
  set: (v: number) => void;
}) {
  return (
    <label className="slider">
      1960{" "}
      <input
        aria-label="Year"
        type="range"
        min={1960}
        max={2025}
        value={year}
        onChange={(e) => set(+e.target.value)}
      />{" "}
      2025 <strong>{year}</strong>
    </label>
  );
}
export default function Trend({
  catalog,
  data,
  ids,
  year,
  set,
  unit,
}: {
  catalog: Catalog;
  data: Data;
  ids: string[];
  year: number;
  set: (n: number) => void;
  unit: string;
}) {
  const [baseline, baseYear] = useState(2000);
  const [playing, play] = useState(false);
  usePause(play);
  useEffect(() => {
    if (!playing) return;
    if (year >= 2025) {
      play(false);
      return;
    }
    const timer = window.setTimeout(() => set(year + 1), 750);
    return () => window.clearTimeout(timer);
  }, [year, playing, set]);
  const all = ids
    .flatMap((c) => data[c] || [])
    .filter((v): v is number => v != null);
  const max = Math.max(...all, 1),
    x = (i: number) => i * (560 / 65) + 16,
    y = (v: number) => 175 - (160 * v) / max;
  const colors = ["var(--ice)", "var(--gold)", "var(--mint)"];
  return (
    <section className="trend">
      <div className="row">
        {ids.map((c, i) => (
          <div key={c} style={{ color: colors[i] }}>
            <span>
              <i aria-hidden="true" className={"sample s" + i} />
              {catalog.countries[c].name}
            </span>
            <strong>{fmt(data[c]?.[year - 1960])}</strong>
          </div>
        ))}
      </div>
      <p>
        {unit} · {year}
      </p>
      {all.length ? (
        <>
          <small>{fmt(max)}</small>
          <svg
            viewBox="0 0 592 190"
            role="img"
            aria-label="Annual values, starting at zero. Table follows."
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              set(
                1960 +
                  Math.max(
                    0,
                    Math.min(
                      65,
                      Math.round(
                        ((((e.clientX - box.left) * 592) / box.width - 16) *
                          65) /
                          560,
                      ),
                    ),
                  ),
              );
            }}
          >
            {[15, 55, 95, 135, 175].map((n) => (
              <path key={n} stroke="var(--line)" d={"M16 " + n + "h560"} />
            ))}
            <path
              stroke="currentColor"
              strokeDasharray="3 5"
              className="sightline"
              style={{ transform: "translateX(" + x(year - 1960) + "px)" }}
              d="M0 0v180"
            />
            {ids.map((c, j) => (
              <g key={c} fill={colors[j]} stroke={colors[j]}>
                {data[c]?.map((v, i, vs) =>
                  v == null ? null : (
                    <g key={i}>
                      {vs[i - 1] != null && (
                        <line
                          x1={x(i - 1)}
                          y1={y(vs[i - 1]!)}
                          x2={x(i)}
                          y2={y(v)}
                          strokeWidth="2"
                          strokeDasharray={[undefined, "7 4", "2 4"][j]}
                        />
                      )}
                      <circle cx={x(i)} cy={y(v)} r={year === i + 1960 ? 5 : 2}>
                        <title>
                          {c} · {1960 + i} · {v}
                        </title>
                      </circle>
                    </g>
                  ),
                )}
              </g>
            ))}
          </svg>
          <small>0</small>
        </>
      ) : (
        <p>No observations for this selection.</p>
      )}
      <Timeline year={year} set={set} />
      <div className="transport">
        <button
          aria-label="− 1 year"
          disabled={year <= 1960}
          onClick={() => {
            play(false);
            set(year - 1);
          }}
        >
          − 1
        </button>
        <button
          onClick={() => {
            if (year === 2025) set(1960);
            play(!playing);
          }}
        >
          {playing ? "Pause" : "Play years"}
        </button>
        <button
          aria-label="+ 1 year"
          disabled={year >= 2025}
          onClick={() => {
            play(false);
            set(year + 1);
          }}
        >
          + 1
        </button>
      </div>
      <p>
        Move the year or tap the chart. Gaps indicate missing reports. Display
        values are rounded.
      </p>
      <details>
        <summary>Change between two years</summary>
        <label>
          Reference year{" "}
          <select value={baseline} onChange={(e) => baseYear(+e.target.value)}>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <p>
          Derived change · {year} minus {baseline} ·{" "}
          {unit.includes("%") ? "percentage points" : unit}
        </p>
        {ids.map((id) => {
          const a = data[id]?.[baseline - 1960],
            b = data[id]?.[year - 1960];
          return (
            <p key={id}>
              {catalog.countries[id].name} ·{" "}
              {a == null || b == null ? "Missing endpoint" : fmt(b - a)}
            </p>
          );
        })}
      </details>
      <details>
        <summary>Annual values · full precision</summary>
        <div
          className="scroll"
          tabIndex={0}
          role="region"
          aria-label="Values by year"
        >
          <table>
            <thead>
              <tr>
                <th>Year</th>
                {ids.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years.map((y) => (
                <tr key={y}>
                  <th>{y}</th>
                  {rows(data, ids, y).map((v, i) => (
                    <td key={i}>{v ?? "No data"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
