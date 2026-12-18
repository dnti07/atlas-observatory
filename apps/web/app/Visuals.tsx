import { useState, useEffect, useMemo } from "react";
import { AgeDial, Ranking, Relations } from "./Plots";
import { usePause } from "./MotionControl";
import { type Catalog, type Data } from "./core";
import { useResource } from "./resources";
import { labels, units } from "./stories";
import { advisory, chartData } from "./quality";
import { rankings } from "./analysis";
import Source from "./Source";
import "./visuals.css";

type Profile = { values: Record<string, Record<number, number | null>> };
const presets = [
  ["GDP and lifespan", 19, 2],
  ["Water and sanitation", 23, 24],
  ["Power and internet", 1, 0],
  ["Age and fertility", 18, 13],
  ["Research and articles", 3, 27],
] as const;
function useLayer(c: Catalog, i: number, enabled: boolean) {
  const code = c.indicators[i].code;
  const { value, failed } = useResource<Data>(
    enabled ? "data/" + code : undefined,
  );
  const data = useMemo(
    () => (value ? chartData(code, value) : undefined),
    [value, code],
  );
  return { data, failed };
}

export default function Visuals({
  catalog,
  path,
  initialPlace,
  initialMetric,
  open,
}: {
  catalog: Catalog;
  path: string;
  initialPlace: string;
  initialMetric: number;
  open: (id: string, metric: number, y: number) => void;
}) {
  const pair = path === "Visuals",
    age = path === "Ages",
    rank = path === "Rankings";
  const [i, axisX] = useState(rank ? initialMetric : 19),
    [j, axisY] = useState(2);
  const [year, seek] = useState(2022);
  const [playing, run] = useState(false),
    [fresh, reset] = useState(true);
  const [speed, pace] = useState(620);
  const [filter, region] = useState("");
  const [place, select] = useState(
    !age && initialPlace === "WLD" ? "IND" : initialPlace,
  );
  const [other, compare] = useState(initialPlace === "JPN" ? "IND" : "JPN");
  const [ascending, order] = useState(false);
  const [log, logX] = useState(true);
  const [expanded, expand] = useState(false);
  const { indicators, countries } = catalog;
  const economies = useMemo(
    () =>
      Object.keys(countries)
        .filter((k) => age || k !== "WLD")
        .sort((a, b) =>
          countries[a].name.localeCompare(countries[b].name, "en"),
        ),
    [countries, age],
  );
  const regions = useMemo(
    () =>
      Array.from(
        new Set(economies.map((k) => countries[k].region.trim())),
      ).sort(),
    [economies, countries],
  );
  const ids = useMemo(
    () =>
      economies.filter((k) => !filter || countries[k].region.trim() === filter),
    [economies, countries, filter],
  );
  const a = useLayer(catalog, i, !age),
    b = useLayer(catalog, j, pair);
  const ref1 = useResource<Profile>(age ? "api/v2/" + place : undefined);
  const ref2 = useResource<Profile>(age ? "api/v2/" + other : undefined);
  const failed = a.failed || b.failed || ref1.failed || ref2.failed;
  const ready = !!(age
    ? ref1.value && ref2.value
    : a.data && (!pair || b.data));
  const first = age
    ? 1960
    : Math.max(indicators[i].first, pair ? indicators[j].first : 1960);
  const last = age
    ? 2025
    : Math.min(indicators[i].last, pair ? indicators[j].last : 2025);
  const y = Math.max(first, Math.min(last, year));
  usePause(run);
  useEffect(() => {
    if (!ready || !playing) return;
    if (y >= last) {
      run(false);
      return;
    }
    const timer = window.setTimeout(() => seek(y + 1), speed);
    return () => window.clearTimeout(timer);
  }, [playing, y, last, speed, ready]);
  function scrub(n: number) {
    run(false);
    reset(false);
    seek(n);
  }
  function setPair(x: number, v: number) {
    axisX(x);
    axisY(v);
    logX(x === 19);
    run(false);
    reset(true);
  }
  function play() {
    if (fresh || y === last) seek(first);
    reset(false);
    run(!playing);
  }
  function pick(id: string) {
    select(id);
  }
  function chooseRegion(value: string) {
    region(value);
    if (value && countries[place].region.trim() !== value)
      select(economies.find((k) => countries[k].region.trim() === value)!);
  }
  const sourceIds = age ? [16, 17, 18] : pair ? [i, j] : [i];
  const groups = (p?: Profile) =>
    sourceIds.map((metric) => p?.values[indicators[metric].code]?.[y] ?? null);
  const scene = { catalog, id: place, year: y, ids, choose: pick };
  const rows = rank && a.data ? rankings(ids, a.data, y, ascending) : [];
  const profileOptions = (disabled: string) =>
    ids.map((k) => (
      <option key={k} value={k} disabled={k === disabled}>
        {countries[k].name}
      </option>
    ));
  const metricOptions = (disabled: number) =>
    labels.map((name, n) => (
      <option key={name} disabled={disabled === n} value={n}>
        {name}
      </option>
    ));
  return (
    <section className="observations">
      <div className="vizTitle">
        <div>
          <small>
            VISUAL STUDIES &nbsp; / &nbsp; {first}–{last}
          </small>
          <h1>
            {pair ? (
              <>
                Paths of <em>progress.</em>
              </>
            ) : rank ? (
              <>
                Shifting <em>ranks.</em>
              </>
            ) : (
              <>
                Generations <em>apart.</em>
              </>
            )}
          </h1>
        </div>
      </div>
      <div className="controlsViz">
        {pair && (
          <label>
            Paired measures
            <select
              aria-label="Paired measures"
              value={presets.findIndex(([, x, v]) => x === i && v === j)}
              onChange={(e) => {
                const [, x, v] = presets[+e.target.value];
                setPair(x, v);
              }}
            >
              <option disabled value={-1}>
                Custom
              </option>
              {presets.map(([name], k) => (
                <option key={name} value={k}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        {!age && (
          <label>
            {pair ? "Horizontal axis" : "Measure"}
            <select
              aria-label={pair ? "Horizontal axis" : "Rank measure"}
              value={i}
              onChange={(e) => setPair(+e.target.value, j)}
            >
              {metricOptions(pair ? j : -1)}
            </select>
          </label>
        )}
        {pair && (
          <label>
            Vertical axis
            <select value={j} onChange={(e) => setPair(i, +e.target.value)}>
              {metricOptions(i)}
            </select>
          </label>
        )}
        {rank && (
          <label>
            Order
            <select
              value={ascending ? "low" : "high"}
              onChange={(e) => order(e.target.value === "low")}
            >
              <option value="high">Highest first</option>
              <option value="low">Lowest first</option>
            </select>
          </label>
        )}
        {!age && (
          <label>
            Region
            <select
              value={filter}
              onChange={(e) => chooseRegion(e.target.value)}
            >
              <option value="">All regions</option>
              {regions.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          {age ? "First place" : "Follow a place"}
          <select
            aria-label={age ? "First place" : "Follow a place"}
            value={place}
            onChange={(e) => pick(e.target.value)}
          >
            {profileOptions(age ? other : "")}
          </select>
        </label>
        {age && (
          <label>
            Second place
            <select
              aria-label="Second place"
              value={other}
              onChange={(e) => compare(e.target.value)}
            >
              {profileOptions(place)}
            </select>
          </label>
        )}
      </div>
      {sourceIds.includes(3) && <aside className="advisory">{advisory}</aside>}
      <div className="stageViz">
        <div className="vizClock">
          <strong>{y}</strong>
          <button disabled={!ready} onClick={play}>
            {playing
              ? "Pause"
              : fresh
                ? "Play from " + first
                : y === last
                  ? "Replay"
                  : "Play"}
          </button>
          <label>
            {first}
            <input
              aria-label="Visual year"
              type="range"
              min={first}
              max={last}
              value={y}
              onChange={(e) => scrub(+e.target.value)}
            />
            {last}
          </label>
          <select
            aria-label="Visual speed"
            value={speed}
            onChange={(e) => pace(+e.target.value)}
          >
            <option value={1240}>½×</option>
            <option value={620}>1×</option>
            <option value={310}>2×</option>
          </select>
        </div>
        {failed ? (
          <p role="alert">
            This series could not load.{" "}
            <button onClick={() => location.reload()}>Retry</button>
          </p>
        ) : !ready ? (
          <p role="status">Loading observations…</p>
        ) : (
          <div className={age ? "dials" : "plotGrid"}>
            {age ? (
              <>
                <AgeDial
                  name={countries[place].name}
                  values={groups(ref1.value)}
                />
                <AgeDial
                  name={countries[other].name}
                  values={groups(ref2.value)}
                />
              </>
            ) : pair ? (
              <Relations
                key={i + "-" + j}
                {...scene}
                horizontal={{ metric: i, data: a.data! }}
                vertical={{ metric: j, data: b.data! }}
                first={first}
                last={last}
                log={log}
              />
            ) : (
              <Ranking
                {...scene}
                data={a.data!}
                metric={i}
                ascending={ascending}
                all={rows}
              />
            )}
          </div>
        )}
      </div>
      <div className="explainViz">
        <div>
          <h3>
            {pair
              ? "How do the measures move together?"
              : rank
                ? "How are the bars ordered?"
                : "How old is a population?"}
          </h3>
          <p>
            {pair
              ? "The gold trail joins consecutive years for the selected economy. Gaps break the line. Fixed axes keep the same scale during playback. Moving together does not show that one measure caused the other."
              : rank
                ? "The chart orders up to ten economies by unrounded values. The scale uses the largest observed value for this region over the full series. Equal values share a position, with country codes deciding display order. Changes in reporting can shift the ranks even when a value stays the same."
                : "Each circle represents the entire population of one place in the selected year. Gold shows ages 65 and up. The arcs divide the circle by the reported shares, scaled to remove small rounding differences. The figures give each age group’s percentage of the population."}
          </p>
          {pair && i === 19 && (
            <label className="logToggle">
              <input
                type="checkbox"
                checked={log}
                onChange={(e) => logX(e.target.checked)}
              />{" "}
              Logarithmic GDP axis · equal distances show equal ratios
            </label>
          )}
          {age && <a href="#Story5">Read the age story ↗</a>}
        </div>
        <button onClick={() => open(place, age ? 18 : i, y)}>
          Explore {countries[place].name} in {y} ↗
        </button>
      </div>
      {!age && ready && (
        <details onToggle={(e) => expand(e.currentTarget.open)}>
          <summary>
            All {ids.length} economies · {y} · full precision
          </summary>
          {expanded && (
            <div
              className="scroll"
              tabIndex={0}
              role="region"
              aria-label="Values by economy"
            >
              <table>
                <thead>
                  <tr>
                    {rank && <th>Rank</th>}
                    <th>Economy</th>
                    {sourceIds.map((t) => (
                      <th key={t}>
                        {labels[t]} · {units[t]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(rank
                    ? [
                        ...rows.map((d) => d.id),
                        ...ids.filter((k) => a.data?.[k]?.[y - 1960] == null),
                      ]
                    : ids
                  ).map((k) => (
                    <tr key={k}>
                      {rank && (
                        <td>{rows.find((r) => r.id === k)?.rank ?? "—"}</td>
                      )}
                      <th>{countries[k].name}</th>
                      <td>{a.data?.[k]?.[y - 1960] ?? "No data"}</td>
                      {pair && <td>{b.data?.[k]?.[y - 1960] ?? "No data"}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </details>
      )}
      {sourceIds.map((k) => (
        <details key={k}>
          <summary>{labels[k]} · source and download</summary>
          <Source catalog={catalog} index={k} />
        </details>
      ))}
    </section>
  );
}
