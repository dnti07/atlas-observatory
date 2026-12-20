import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { limits } from "./stories";
import { base, type Catalog } from "./core";
import { type Geography, getGlobe } from "./globeDraw";
import { engraving, paint, typeset } from "./engrave";
import {
  collections,
  initial,
  printLink,
  readPlate,
  sheetRows,
  themes,
  type Almanac,
  type Plate,
} from "./portrait";
import { useResource } from "./resources";
import { allowMotion } from "./MotionControl";
import { changeLink } from "./change";
import "./portraits.css";

export default function Portraits({
  catalog,
  query,
  open,
}: {
  catalog: Catalog;
  query: string;
  open: (id: string, index: number, year: number) => void;
}) {
  const first = useMemo(() => readPlate(catalog, query), [catalog, query]);
  const [p, set] = useState(first ?? initial);
  const [invalid, flag] = useState(!first);
  const [failed, fail] = useState(false);
  const [land, ready] = useState<Geography>();
  const [msg, say] = useState("");
  const [share, show] = useState("");
  const [busy, wait] = useState(false);
  const art = useRef<HTMLCanvasElement>(null);
  const { place, year, style, set: group } = p;
  const country = catalog.countries[place];
  const result = useResource<Almanac>("api/v2/" + place);
  const sheet = useMemo(
    () => result.value && sheetRows(catalog, result.value, p),
    [result.value, p, catalog],
  );
  const places = useMemo(
    () =>
      Object.keys(catalog.countries).sort((a, b) =>
        catalog.countries[a].name.localeCompare(
          catalog.countries[b].name,
          "en",
        ),
      ),
    [catalog],
  );
  useEffect(() => {
    let live = true;
    Promise.all([getGlobe(), typeset()])
      .then(([g]) => {
        if (live) ready(g);
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, []);
  const paper = useMemo(
    () => land && engraving(catalog, land, { ...initial, place, style }),
    [land, catalog, place, style],
  );
  useLayoutEffect(() => {
    if (art.current && paper && sheet) paint(art.current, paper, p, sheet);
  }, [paper, sheet, p]);
  const loaded = !!paper && !!sheet;
  useLayoutEffect(() => {
    if (loaded && art.current && allowMotion()) {
      const motion = art.current.animate(
        [
          { opacity: 0.5, transform: "translateY(9px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 410, easing: "cubic-bezier(.16,.8,.25,1)" },
      );
      const end = () => motion.cancel();
      window.addEventListener("atlas:pause", end);
      return () => {
        end();
        window.removeEventListener("atlas:pause", end);
      };
    }
  }, [loaded, place, style, group]);
  function update(values: Partial<Plate>) {
    const next = { ...p, ...values };
    set(next);
    flag(false);
    say("");
    show("");
    history.replaceState(history.state, "", printLink(next));
  }
  async function copy() {
    const link = new URL(printLink(p), location.href).href;
    try {
      await navigator.clipboard.writeText(link);
      say("Link copied.");
    } catch {
      show(link);
      say("Select and copy this link.");
    }
  }
  function save() {
    if (!loaded || !art.current || busy) return;
    say("");
    wait(true);
    art.current.toBlob((blob) => {
      wait(false);
      if (!blob) {
        say("Could not create this print. Try closing other tabs and reload.");
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download =
        "ATLAS-" +
        place +
        "-" +
        year +
        "-" +
        (group + 1) +
        "-" +
        themes[style].name +
        ".png";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }, "image/png");
  }
  return (
    <section className="portraitSuite">
      <div className="studio">
        <div className="pressIntro">
          <small className="eyebrow">
            THE PRINT ROOM &nbsp; / &nbsp; 01–08
          </small>
          <h1>
            Country <em>portraits.</em>
          </h1>
          <p>
            Choose a place and a year. Each print pairs its map with four
            histories ending in that year.
          </p>
        </div>
        {invalid && (
          <p role="alert">
            This selection was invalid. Showing the default portrait until you
            choose another.
          </p>
        )}
        <div className="pressFields">
          <label>
            Place
            <select
              aria-label="Portrait place"
              value={place}
              onChange={(e) => update({ place: e.target.value })}
            >
              {places.map((k) => (
                <option key={k} value={k}>
                  {catalog.countries[k].name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Collection
            <select
              aria-label="Portrait collection"
              value={group}
              onChange={(e) => update({ set: +e.target.value })}
            >
              {collections.map((c, i) => (
                <option key={c.title} value={i}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="pressYear">
          <button
            aria-label="Previous year"
            disabled={year === 1960}
            onClick={() => update({ year: year - 1 })}
          >
            −
          </button>
          <strong>{year}</strong>
          <input
            type="range"
            aria-label="Portrait year"
            min="1960"
            max="2025"
            value={year}
            onChange={(e) => update({ year: +e.target.value })}
          />
          <button
            aria-label="Next year"
            disabled={year === 2025}
            onClick={() => update({ year: year + 1 })}
          >
            +
          </button>
        </div>
        <div className="pressThemes" role="group" aria-label="Print colour">
          {themes.map((t, i) => (
            <button
              key={t.name}
              aria-pressed={style === i}
              onClick={() => update({ style: i })}
            >
              <i style={{ backgroundColor: t.paper }} />
              {t.name}
            </button>
          ))}
        </div>
      </div>
      <div
        className="printFrame"
        aria-busy={!loaded && !failed && !result.failed}
      >
        {failed || result.failed ? (
          <p role="alert">
            The print could not be prepared.{" "}
            <button onClick={() => location.reload()}>Retry</button>
          </p>
        ) : !loaded ? (
          <p role="status">Preparing the print…</p>
        ) : null}
        <canvas
          width={2000}
          height={2500}
          hidden={!loaded}
          ref={art}
          aria-label={
            country.name +
            " in " +
            year +
            " · " +
            collections[group].title +
            ". Values and sources follow."
          }
          role="img"
        />
      </div>
      <div className="pressActions">
        <div>
          <button className="cta" disabled={!loaded || busy} onClick={save}>
            Save PNG ↓
          </button>
          <button onClick={copy}>Copy link</button>
        </div>
        <small>2,000 × 2,500 px &nbsp; / &nbsp; 4:5</small>
        <div role="status">{msg}</div>
        {share && (
          <input
            aria-label="Portrait link"
            readOnly
            value={share}
            onFocus={(e) => e.target.select()}
          />
        )}
      </div>
      <section className="pressNotes">
        <small>READ THE PRINT &nbsp; / &nbsp; {year}</small>
        <h2>{country.name}</h2>
        <p>
          Each line has its own vertical scale. Gaps mark years without a
          displayed value. The map uses present-day boundaries for every year.{" "}
          {place !== "WLD" &&
            "A centre dot locates the capital where coordinates are available."}
        </p>
        <div className="pressEvidence">
          {sheet?.map((row) => (
            <div key={row.metric.code}>
              <h3>{row.label}</h3>
              <strong>{row.display}</strong>
              <span>{row.unit}</span>
              <button onClick={() => open(place, row.i, year)}>
                Explore series ↗
              </button>
              <details>
                <summary>Source &amp; limits</summary>
                <p>{row.metric.definition}</p>
                <p>{row.metric.limit || limits[row.i]}</p>
                {row.withheld && (
                  <p>
                    ATLAS withholds this reading pending review.{" "}
                    <a href="#Methods">Why?</a>
                  </p>
                )}
                <a
                  href={
                    "https://data.worldbank.org/indicator/" + row.metric.code
                  }
                >
                  {row.metric.code} ↗
                </a>
              </details>
            </div>
          ))}
        </div>
        <p>
          World Bank World Development Indicators · CC BY 4.0 · retrieved{" "}
          {catalog.retrieved}. Geography from Natural Earth via world-atlas.{" "}
          <a href="#Methods">Methods ↗</a>
        </p>
        <div className="row">
          <a href={base + "/api/v2/" + place + ".json"}>
            Download country file ↗
          </a>
          {sheet && (
            <a href={changeLink(sheet[0].metric.code, [place])}>
              Compare years ↗
            </a>
          )}
        </div>
      </section>
    </section>
  );
}
