import { Gallery, Viewer, Etching } from "./Gallery";
import { useState } from "react";
import { base, fmt } from "./core";
import { folios, type Folio } from "./folios";
import { firstFolio } from "./chronicle";
import historical from "../public/historical.json";

const estimates: Record<
  string,
  Record<string, number[]>
> = historical.estimates;
const subjects = Array.from(new Set(folios.map((f) => f.tradition))).sort();
const other = ["Commerce", "Literature", "Cartography"];
export function Population() {
  const [year, set] = useState("1500");
  const figures = estimates[year],
    numbers = Object.values(figures).flat();
  const highest = Math.max(...numbers),
    lowest = Math.min(...numbers);
  return (
    <section className="estimates">
      <div>
        <small>HISTORICAL DEMOGRAPHY &nbsp; / &nbsp; WORLD</small>
        <h2>How many people lived then?</h2>
        <p>
          At the close of the fifteenth century, estimates differ by 115 million
          people. Pick a benchmark year to compare the figures collected by the
          US Census Bureau.
        </p>
        <label>
          Benchmark year{" "}
          <select
            aria-label="Benchmark year"
            value={year}
            onChange={(e) => set(e.target.value)}
          >
            {Object.keys(estimates).map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="numbers">
        <small>WORLD POPULATION &nbsp; / &nbsp; {year}</small>
        <h3 aria-live="polite">
          {fmt(lowest)}
          {lowest !== highest ? "–" + fmt(highest) : ""} million
        </h3>
        {Object.entries(figures).map(([name, values]) => (
          <div className="estimate" key={name}>
            <div>
              <span>{name}</span>
              <b>{values.map(fmt).join("–")} million</b>
            </div>
            <div className="axis" aria-hidden="true">
              <div style={{ width: (100 * values[0]) / highest + "%" }} />
              {values.length > 1 && (
                <i
                  style={{
                    width: (100 * (values[1] - values[0])) / highest + "%",
                  }}
                />
              )}
            </div>
          </div>
        ))}
        <p>
          Zero to {fmt(highest)} million · gold hatching extends a source’s low
          estimate to its high estimate. The scale changes with the year.
        </p>
      </div>
      <details>
        <summary>Where the numbers come from</summary>
        <p>
          These are historical reconstructions for the whole world. The headline
          spans the lowest and highest values in this compilation, not a
          statistical confidence interval. The table includes only the listed
          sources and their ranges. Different studies can disagree even about
          the direction of change.
        </p>
        <p>
          Among the sources are Colin McEvedy and Richard Jones’s{" "}
          <i>Atlas of World Population History</i> (1978), John Durand’s 1974
          evaluation of historical population estimates and the UN’s{" "}
          <i>The World at Six Billion</i> (1999).
        </p>
        <p>
          The archive preserves 20 benchmark years between 1000 and 1950 without
          filling intervening years. These figures give no breakdown by faith.
          The modern country series starts separately in 1960.
        </p>
        <p>
          Retrieved {historical.retrieved} ·{" "}
          <a href={historical.url}>US Census Bureau table and bibliography ↗</a>
        </p>
        <a href={base + "/historical.json"} download>
          Download historical estimates · JSON ↓
        </a>
      </details>
    </section>
  );
}
export function Plate({ folio: f }: { folio: Folio }) {
  return (
    <>
      <p className="work">
        {f.place} · {f.tradition}
        <br />
        {f.work}
      </p>
      {f.image && (
        <figure>
          <Viewer piece={f} />{" "}
          <figcaption>
            The Metropolitan Museum of Art · Open Access · CC0 ·{" "}
            <a href={f.url}>Object {f.image} ↗</a> · Select image to enlarge
          </figcaption>
        </figure>
      )}
    </>
  );
}
export function Century() {
  const [subject, select] = useState("All subjects");
  const [q, set] = useState("");
  const matches = folios
    .map((f, i) => ({ f, i }))
    .filter(
      ({ f }) =>
        (subject === "All subjects" ||
          (subject === "Religion"
            ? !other.includes(f.tradition)
            : f.tradition === subject)) &&
        [f.title, f.work, f.place, f.body, f.date, f.tradition]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase().trim()),
    );
  return (
    <>
      <Gallery />
      <section className="artbook">
        <small>THE READING ROOM &nbsp; / &nbsp; {folios.length} SOURCES</small>
        <h2>What survives</h2>
        <p>
          Each entry dates a particular object, edition or event. Some museum
          dates overlap the century. Broadly dated works are grouped together.
          Select a reading for the source and what remains uncertain.
        </p>
        <div className="row">
          <select
            aria-label="Tradition or subject"
            value={subject}
            onChange={(e) => select(e.target.value)}
          >
            <option>All subjects</option>
            <option>Religion</option>
            {subjects.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <input
            type="search"
            aria-label="Search the reading room"
            placeholder="Search places, books or dates"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <button
            onClick={() => {
              set("");
              select("All subjects");
            }}
          >
            Clear
          </button>
        </div>
        <p aria-live="polite">
          {matches.length === 1 ? "1 reading" : matches.length + " readings"}
        </p>
        {matches.map(({ f, i }) => (
          <a
            className="folioRow"
            href={"#Event" + (firstFolio + i)}
            key={f.title}
          >
            {f.image ? (
              <img
                loading="lazy"
                src={base + "/folios/" + f.image + ".jpg"}
                alt=""
              />
            ) : (
              <Etching variant={i} />
            )}
            <div>
              <small>
                {f.date} &nbsp; / &nbsp; {f.tradition}
              </small>
              <h3>{f.title}</h3>
              <span>
                {f.place} · {f.work}
              </span>
            </div>
            <span>↗</span>
          </a>
        ))}
      </section>
      <Population />
      <p>
        Illustrated objects courtesy of{" "}
        <a href="https://www.metmuseum.org/art/collection/search/453337">
          The Metropolitan Museum of Art
        </a>{" "}
        · Open Access (CC0). Entries include modern scholarly descriptions as
        well as digitised sources. The selection reflects surviving evidence and
        collections, not the relative size of any tradition.
      </p>
    </>
  );
}
