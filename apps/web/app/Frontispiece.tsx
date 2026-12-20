import { useEffect, useState } from "react";
import { type Catalog, type Data, fmt } from "./core";
import { usePause } from "./MotionControl";
import { labels, storyMetrics } from "./stories";
import { frontColors } from "./globeDraw";
import Globe from "./Globe";

export const openings = [0, 1, 4, 23];
export default function Frontispiece({
  catalog,
  data,
  index,
  layer,
  pick,
  read,
}: {
  catalog?: Catalog;
  data?: Data;
  index: number;
  layer: (n: number) => void;
  pick: (id: string, y: number) => void;
  read: (year: number) => void;
}) {
  const [year, set] = useState(2022);
  const [playing, play] = useState(false);
  const m = catalog?.indicators[index],
    first = m?.first ?? 1990,
    last = m?.last ?? 2025;
  const time = Math.max(first, Math.min(last, year));
  const share = data?.WLD?.[time - 1960];
  usePause(play);
  useEffect(() => {
    if (!playing || !data) return;
    if (time === last) {
      play(false);
      return;
    }
    const timer = setTimeout(() => set(time + 1), 600);
    return () => clearTimeout(timer);
  }, [time, playing, last, data]);
  const story = storyMetrics.indexOf(index);
  return (
    <>
      <section className="hero split">
        <div className="openingCopy">
          <small className="eyebrow">
            Connected World &nbsp; / &nbsp; Vol. III
          </small>
          <h1>
            <span>The world is </span>
            <span>
              more <em>connected</em>{" "}
            </span>
            <span>than it appears.</span>
          </h1>
          <p>
            Explore the systems, discoveries and forces shaping human
            civilisation.
          </p>
          <div className="row">
            <a className="cta" href="#Explore" onClick={() => pick("", time)}>
              Explore the World <span aria-hidden="true">↗</span>
            </a>
            <a href={"#Story" + story} onClick={() => read(time)}>
              Discover a Story <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        {catalog ? (
          <Globe
            catalog={catalog}
            hero
            data={data ?? {}}
            year={time}
            pick={(id) => pick(id, time)}
          />
        ) : (
          <div className="loading">Loading Earth…</div>
        )}
      </section>
      <section className="chronometer" aria-label="Globe timeline">
        <div className="frontPick">
          <label htmlFor="frontLayer">On the globe</label>
          <select
            id="frontLayer"
            value={index}
            onChange={(e) => {
              const i = +e.target.value,
                meta = catalog?.indicators[i];
              play(false);
              if (meta) set(Math.min(meta.last, Math.max(meta.first, time)));
              layer(i);
            }}
          >
            {openings.map((i) => (
              <option key={i} value={i}>
                {labels[i]}
              </option>
            ))}
          </select>
        </div>
        <div className="frontLegend" aria-label="Map key">
          <span>Population share</span>
          <div>
            <span>0%</span>
            <div>
              {frontColors.map((c, i) => (
                <i
                  key={c}
                  style={{ backgroundColor: c }}
                  title={20 * i + "–" + (20 * i + 20) + "%"}
                />
              ))}
            </div>
            <span>100%</span>
          </div>
          <span className="missingKey">Grey · no data</span>
        </div>
        <div className="frontWave">
          <button
            disabled={!data}
            aria-label={
              playing ? "Pause globe timeline" : "Play globe timeline"
            }
            onClick={() => {
              if (time === last) set(first);
              play(!playing);
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d={playing ? "M5 3H8V17H5ZM12 3H15V17H12Z" : "M5 3L17 10L5 17Z"}
              />
            </svg>
          </button>
          <strong>{time}</strong>
          <div>
            <input
              aria-label="Globe year"
              type="range"
              value={time}
              min={first}
              max={last}
              onChange={(e) => {
                play(false);
                set(+e.target.value);
              }}
            />
            <div>
              <span>{first}</span>
              <span>{last}</span>
            </div>
          </div>
        </div>
        <button
          className="worldShare"
          title="Explore the World aggregate"
          onClick={() => pick("WLD", time)}
        >
          <span>World ↗</span>
          <strong>
            {share == null ? (data ? "No data" : "…") : fmt(share) + "%"}
          </strong>
        </button>
      </section>
    </>
  );
}
