import { usePause } from "./MotionControl";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { Plate } from "./Century";
import { folios } from "./folios";
import { events, worlds, chronology, firstFolio } from "./chronicle";
import { base } from "./core";
import { fmt } from "./core";

const Illustration = dynamic(() => import("./Illustration"), {
  loading: () => <div style={{ aspectRatio: "520/254" }} />,
});
export function Seal({ id, phase = 0 }: { id: number; phase?: number }) {
  return (
    <svg
      className="seal"
      viewBox="-160 -160 320 320"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".75"
    >
      <circle r="146" opacity=".35" />
      <circle r="138" strokeDasharray="1 5" />
      <circle r="119" opacity=".5" />
      {Array.from({ length: 48 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 7.5 + ")"}>
          <path d={i % 6 ? "M0 143V146" : "M0 134V151"} />
        </g>
      ))}
      <g transform={"rotate(" + phase + ")"}>
        {Array.from({ length: 36 }, (_, i) => {
          const t = i * 5;
          if (id === 0)
            return (
              <ellipse key={i} rx={i * 3.3} ry="119" transform="rotate(-24)" />
            );
          if (id === 1)
            return (
              <path
                key={i}
                d={
                  "M-110 " +
                  (i - 18) * 2 +
                  " Q -45 " +
                  (i - 18) * 10 +
                  " 0 0 T110 " +
                  (18 - i) * 2
                }
              />
            );
          if (id === 2)
            return (
              <circle
                key={i}
                cx="0"
                cy="-47"
                r="70"
                transform={"rotate(" + 2 * t + ")"}
              />
            );
          if (id === 3)
            return (
              <rect
                key={i}
                x="-79"
                y="-79"
                width="158"
                height="158"
                transform={"rotate(" + i * 2.5 + ")"}
              />
            );
          return (
            <ellipse
              key={i}
              rx="118"
              ry={28 + i * 0.7}
              transform={"rotate(" + t + ")"}
            />
          );
        })}
      </g>
      <circle r="5" fill="currentColor" />
    </svg>
  );
}

export function Collection() {
  return (
    <section className="collection">
      <small>THE COLLECTION &nbsp; / &nbsp; I — V</small>
      <h2>Five ways to see the world.</h2>
      <div className="folio">
        {worlds.map((w, i) => (
          <a key={w.name} href={"#" + w.name}>
            <small>{["I", "II", "III", "IV", "V"][i]}</small>
            <Seal id={i} />
            <h3>{w.name}</h3>
            <span>{w.title} ↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
const specs = [
  [
    "A shadow and a road",
    "Angle between the verticals",
    "°",
    1,
    20,
    0.1,
    7.2,
    "Suppose two points lie 800 km apart along one meridian. Divide 360° by their angular separation and multiply by 800 km. This idealised version of Eratosthenes’ method uses a modern example distance.",
  ],
  [
    "A message under the sea",
    "One-way fibre length",
    "km",
    100,
    20000,
    100,
    6500,
    "A device sends data to a router. At a landing station, optical equipment sends pulses through fibre. The far end receives them and a reply travels back. Assume 200,000 km/s in glass. Twice the path length divided by speed gives the propagation time. Switching, queues and detours add delay. The animation slows the journey for display.",
  ],
  [
    "Reading a survival rate",
    "Deaths per 1,000 live births",
    "per 1,000",
    0,
    250,
    1,
    35,
    "Each mark represents ten births. Imagine 10,000 births facing the same under-five mortality risk. Multiply that risk by 10,000 and subtract the expected deaths. This model uses a hypothetical rate. The country explorer reports the published estimates.",
  ],
  [
    "Four bits of memory",
    "Unsigned integer",
    "decimal",
    0,
    15,
    1,
    9,
    "From left to right, each switch contributes 8, 4, 2 or 1. Tap a bit to reverse it. A four-bit register has sixteen states. Adding one to 1111 returns 0000 with a carry into the next position.",
  ],
  [
    "The colour of distance",
    "Redshift",
    "z",
    0,
    12,
    0.1,
    6,
    "The two traces share a horizontal scale. Start with a spectral line emitted at 500 nanometres. Multiply its wavelength by (1 + z). As redshift increases, the line moves into the infrared. This model represents wavelength alone and does not infer an age or distance.",
  ],
] as const;
export function result(id: number, v: number) {
  return [
    fmt(288000 / v) + " km",
    fmt(v / 100) + " ms",
    fmt(10000 - v * 10) + " survivors",
    v.toString(2).padStart(4, "0"),
    fmt(500 * (1 + v)) + " nm",
  ][id];
}
function Experiment({ id }: { id: number }) {
  const [title, label, unit, min, max, step, start, text] = specs[id];
  const [v, value] = useState<number>(start);
  const [running, run] = useState(false);
  const w = worlds[id];
  const stage = useRef<HTMLElement>(null);
  function set(n: number) {
    run(false);
    value(n);
  }
  usePause(run);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      stage.current?.classList.toggle("asleep", !entry.isIntersecting);
      if (!entry.isIntersecting) run(false);
    });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!running) return;
    if (v >= max) {
      run(false);
      return;
    }
    const t = window.setTimeout(
      () => value(Math.min(max, Math.round((v + step) * 10) / 10)),
      Math.max(40, (8000 * step) / (max - min)),
    );
    return () => window.clearTimeout(t);
  }, [v, running, step, max, min]);
  return (
    <section ref={stage} className="experiment">
      <div className="worldhead">
        <a href="#Worlds">← Collection</a>
        <h1>{w.name}</h1>
        <h3>{w.title}</h3>
        <p>{w.intro}</p>
      </div>
      <div className="modelText">
        <small>INTERACTIVE STUDY &nbsp; / &nbsp; MODEL</small>
        <h2>{title}</h2>
        <p>{text}</p>
        {id === 4 && (
          <a href="https://science.nasa.gov/mission/webb/early-universe/">
            Webb and redshift · NASA ↗
          </a>
        )}
        {id === 1 && (
          <a href="https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Data_Center/DCI/4-0/Netapp/dciNetapp.pdf#page=12">
            Propagation delay · Cisco ↗
          </a>
        )}
      </div>
      <div className="instrument">
        <Illustration id={id} v={v} />
        <small>
          {
            [
              "Estimated circumference",
              "Round trip in fibre",
              "Expected to reach age five",
              "Register state",
              "Observed wavelength",
            ][id]
          }
        </small>
        <output aria-live={running ? "off" : "polite"}>{result(id, v)}</output>
        {id === 3 && (
          <div className="row">
            {[8, 4, 2, 1].map((bit) => (
              <button
                key={bit}
                aria-pressed={!!(v & bit)}
                onClick={() => set(v ^ bit)}
              >
                {bit}
              </button>
            ))}
            <button onClick={() => set((v + 1) % 16)}>+ 1</button>
          </div>
        )}
        <label>
          {label} · {fmt(v)} {unit}
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={v}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <div className="modelButtons">
          <button
            onClick={() => {
              if (v >= max) value(min);
              run(!running);
            }}
          >
            {running ? "Pause model" : v >= max ? "Replay model" : "Run model"}
          </button>
          <button onClick={() => set(start)}>Reset</button>
        </div>
      </div>
    </section>
  );
}
export function History({ world = -1 }: { world?: number }) {
  const [query, set] = useState("");
  const [cursor, move] = useState(0);
  const [filter, select] = useState(world);
  const shown = chronology
    .map((i) => ({ e: events[i], i }))
    .filter(
      ({ e, i }) =>
        (filter < 0 || e[1] === filter) &&
        [
          e[0],
          worlds[e[1]].name,
          e[2],
          e[3],
          folios[i - firstFolio]?.place,
          folios[i - firstFolio]?.tradition,
          folios[i - firstFolio]?.work,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  const highlight = shown[cursor] || shown[0];
  return (
    <section className="history">
      <small>THE HISTORICAL RECORD</small>
      <h2>{world < 0 ? "A history of connection" : "From the archive"}</h2>
      {world < 0 && (
        <>
          <p>
            Read across centuries or follow a single subject. Dates mark
            selected episodes, with approximate periods for ancient works.
            Related entries are editorial connections.
          </p>
          <a className="centuryLink" href="#Fifteenth">
            Special collection · Faith, ink and empire · 1401–1500 ↗
          </a>
          <div className="row">
            <input
              type="search"
              aria-label="Search history"
              placeholder="Try Baghdad, India, Apollo or 1969"
              value={query}
              onChange={(e) => {
                move(0);
                set(e.target.value);
              }}
            />
            <select
              aria-label="Filter history"
              value={filter}
              onChange={(e) => {
                move(0);
                select(+e.target.value);
              }}
            >
              <option value={-1}>All worlds</option>
              {worlds.map((w, i) => (
                <option key={i} value={i}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
      {shown.length > 1 && (
        <section className="reader">
          <div>
            <small>
              PASSAGE {cursor + 1} / {shown.length} &nbsp; · &nbsp;{" "}
              {worlds[highlight.e[1]].name.toUpperCase()}
            </small>
            <h3>
              {highlight.e[0]} &nbsp;·&nbsp; {highlight.e[2]}
            </h3>
            <p>{highlight.e[3]}</p>
            <a href={"#Event" + highlight.i}>Source and related history ↗</a>
          </div>
          {folios[highlight.i - firstFolio]?.image ? (
            <img
              className="readerPlate"
              key={highlight.i}
              src={
                base +
                "/folios/" +
                folios[highlight.i - firstFolio].image +
                ".jpg"
              }
              alt={folios[highlight.i - firstFolio].work}
            />
          ) : (
            <Seal id={highlight.e[1]} phase={cursor * 6} />
          )}
          <label>
            <span>Browse in sequence · one step per entry</span>
            <input
              aria-label="Browse in sequence · one step per entry"
              aria-valuetext={highlight.e[0] + " " + highlight.e[2]}
              type="range"
              min="0"
              max={shown.length - 1}
              value={cursor}
              onChange={(e) => move(+e.target.value)}
            />
          </label>
        </section>
      )}
      <p aria-live="polite">
        {shown.length === 0
          ? "No entries match. Try another date or subject."
          : shown.length === 1
            ? "1 entry"
            : shown.length + " entries"}
      </p>
      {shown.map(({ e, i }) => (
        <a className="epoch" key={i} href={"#Event" + i}>
          <small>{e[0]}</small>
          <h3>{e[2]}</h3>
          <span>{worlds[e[1]].name} ↗</span>
        </a>
      ))}
    </section>
  );
}
export function EventPage({ index }: { index: number }) {
  const [date, id, title, text, url, related] = events[index];
  const position = chronology.indexOf(index),
    prevId = chronology[position - 1],
    nextId = chronology[position + 1],
    folio = folios[index - firstFolio];
  const next = events.findIndex((e) => e[2] === related);
  return (
    <article className="event">
      {folio ? (
        <a href="#Fifteenth">← Fifteenth-century collection</a>
      ) : (
        <a href="#History">← Full history</a>
      )}
      <div className="row">
        <small>
          {worlds[id].name.toUpperCase()} &nbsp; / &nbsp; {date}
        </small>
      </div>
      {!folio && <Seal id={id} />}
      <h2>{title}</h2>
      {folio && <Plate folio={folio} />}
      <p>{text}</p>
      {folio && (
        <aside>
          <small>READING THE SOURCE</small>
          <p>{folio.caution}</p>
        </aside>
      )}
      <a href={url}>Source · {new URL(url).hostname.replace("www.", "")} ↗</a>
      <div className="row">
        <a href={"#" + worlds[id].name}>Explore {worlds[id].name}</a>
        <a href={"#Event" + next}>Related · {related} ↗</a>
      </div>
      <div className="row">
        {position > 0 && <a href={"#Event" + prevId}>← {events[prevId][2]}</a>}
        {position < chronology.length - 1 && (
          <a href={"#Event" + nextId}>{events[nextId][2]} →</a>
        )}
      </div>
    </article>
  );
}
export function World({ id, open }: { id: number; open: (n: number) => void }) {
  const w = worlds[id];
  return (
    <>
      <Experiment key={id} id={id} />
      <div className="row">
        <a className="cta" href="#Explore" onClick={() => open(w.metric)}>
          Open the data ↗
        </a>
        <a href={"#Story" + w.story}>Read the field note →</a>
      </div>
      <History world={id} key={"history" + id} />
      <a className="next" href={"#" + worlds[(id + 1) % 5].name}>
        Next world · {worlds[(id + 1) % 5].name} →
      </a>
    </>
  );
}
