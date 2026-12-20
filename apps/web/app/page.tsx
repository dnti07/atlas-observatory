"use client";
import { useEffect, useLayoutEffect, useState, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import { useResource } from "./resources";
import { MotionControl } from "./MotionControl";
import { advisory, chartData, flagged, researchCode } from "./quality";
import { Sparkline } from "./Sparkline";
import { changeLink } from "./change";
const Change = dynamic(() => import("./Change"));
const Visuals = dynamic(() => import("./Visuals"));
const MotionMap = dynamic(() => import("./MotionMap"));
import Globe from "./Globe";
import Finder from "./Finder";
import Frontispiece from "./Frontispiece";
import { printLink, initial, collections } from "./portrait";
const Portraits = dynamic(() => import("./Portraits"));

import Trend from "./Trend";
import Source from "./Source";
import { Data, Catalog, fmt, base } from "./core";
import { stories, labels, units, storyMetrics, mapLayers } from "./stories";

import { Collection, History, EventPage, World } from "./Worlds";
import { Century, Population } from "./Century";
import { Etching } from "./Gallery";
import { events, worlds } from "./chronicle";
const pages = [
  "Home",
  "Worlds",
  "History",
  "Explore",
  "Compare",
  "Visuals",
  "Portraits",
  "Stories",
  "Data",
  "Methods",
  "About",
];
const github = "https://github.com/dnti07/atlas-observatory";
export default function Page() {
  const [ready, setReady] = useState(false);
  const [rankIndex, rankLayer] = useState(26);
  const [front, layerFront] = useState(0);
  const [mapIndex, mapLayer] = useState(0);
  const [path, navigate] = useState("Home");
  const [query, setQuery] = useState("");
  const [light, theme] = useState(false);
  const [year, setYear] = useState(2022);
  const [ids, choose] = useState(["IND", "BRA"]);
  const [index, layer] = useState(0);
  const [q, search] = useState("");
  // Focus before paint so a delayed callback cannot steal the first keystroke.
  useLayoutEffect(() => {
    document.querySelector("main")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    try {
      theme(localStorage.getItem("atlas-theme") === "light");
    } catch {}
    const sync = () => {
      const fragment = location.hash.slice(1);
      const route = /^(Change|Portraits)\?/.test(fragment)
        ? fragment.split("?")[0]
        : fragment;
      setQuery(fragment.slice(route.length + 1));
      navigate(
        pages.includes(route) ||
          route === "Fifteenth" ||
          ["Motion", "Ages", "Rankings", "Change"].includes(route) ||
          worlds.some((w) => w.name === route) ||
          (/^Event[0-9]+$/.test(route) && events[+route.slice(5)]) ||
          /^Story[0-8]$/.test(route)
          ? route
          : "Home",
      );
      setReady(true);
      search("");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const world = worlds.findIndex((w) => w.name === path);
  const eventIndex = path.startsWith("Event") ? +path.slice(5) : -1;
  const story = path.startsWith("Story") ? +path.slice(-1) : -1;
  const article = stories[story];
  const home = path === "Home",
    map = path === "Motion",
    explore = path === "Explore";
  const change = path === "Change";
  const visual = ["Visuals", "Ages", "Rankings"].includes(path);
  const n = article
    ? storyMetrics[story]
    : map
      ? mapIndex
      : home
        ? front
        : index;
  const needsSeries = home || explore || map || path === "Compare" || !!article;
  const directory = useResource<Catalog>(
    ready &&
      (needsSeries ||
        visual ||
        change ||
        path === "Portraits" ||
        path === "Methods" ||
        path === "Data")
      ? "data/index"
      : undefined,
  );
  const catalog = directory.value,
    selected = ids[0],
    c = catalog?.countries[selected];
  const series = useResource<Data>(
    needsSeries && catalog ? "data/" + catalog.indicators[n].code : undefined,
  );
  const profile = useResource<{
    values: Record<string, Record<number, number | null>>;
  }>(explore ? "api/v2/" + selected : undefined);
  const code = catalog?.indicators[n]?.code;
  const data = useMemo(
    () => (series.value && code ? chartData(code, series.value) : undefined),
    [code, series.value],
  );
  const opening = (id: string, metric: number, y: number) => {
    layer(metric);
    setYear(y);
    pick(id);
  };
  const tabs = [
    ["Visuals", "Relationships"],
    ["Rankings", "Rankings"],
    ["Ages", "Age structure"],
    ["Motion", "Time lapse"],
    ["Change", "Then & now"],
  ];
  const error = directory.failed || series.failed || profile.failed;
  function pick(id: string) {
    choose(
      [id, ...ids.filter((i) => i !== id), id === "IND" ? "BRA" : "IND"]
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, ids.length),
    );
    location.hash = "Explore";
  }
  const options = (pos: number) =>
    catalog &&
    Object.keys(catalog.countries)
      .sort((a, b) =>
        catalog.countries[a].name.localeCompare(
          catalog.countries[b].name,
          "en",
        ),
      )
      .map((k) => (
        <option
          key={k}
          value={k}
          disabled={pos >= 0 && ids.includes(k) && ids[pos] !== k}
        >
          {catalog.countries[k].name}
        </option>
      ));
  const metric = (
    <select
      aria-label="Indicator"
      value={index}
      onChange={(e) => layer(+e.target.value)}
    >
      {labels.map((l, i) => (
        <option key={l} value={i}>
          {l}
        </option>
      ))}
    </select>
  );
  const list = (
    <section className="list">
      <small>FIELD NOTES / 01 — 09</small>
      <h2>Stories of a connected world</h2>
      <a className="filmLink" href="#Motion">
        Explore 15 time-lapse maps <span>1960–2025 ↗</span>
      </a>
      {(home ? stories.slice(5) : stories).map(([title, question], k) => {
        const i = home ? k + 5 : k;
        return (
          <a
            className="entry"
            key={title}
            href={"#Story" + i}
            onClick={() => setYear(2022)}
          >
            <small>0{i + 1}</small>
            <Etching variant={i} />
            <div>
              <h3>{title}</h3>
              <p>{question}</p>
            </div>
            <span>↗</span>
          </a>
        );
      })}
      {home && (
        <a className="filmLink" href="#Stories">
          All nine stories <span>Open index ↗</span>
        </a>
      )}
    </section>
  );
  return (
    <div className={light ? "light site" : "site"}>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <header>
        <a className="brand" href="#Home">
          <svg
            viewBox="0 0 40 40"
            width="36"
            aria-hidden="true"
            stroke="currentColor"
            fill="none"
          >
            <circle cx="20" cy="20" r="17" />
            <ellipse
              cx="20"
              cy="20"
              rx="8"
              ry="17"
              transform="rotate(30 20 20)"
            />
            <ellipse
              cx="20"
              cy="20"
              rx="19"
              ry="6"
              transform="rotate(-24 20 20)"
            />
          </svg>
          ATLAS
        </a>
        <nav>
          {pages.slice(1).map((p) => (
            <a
              key={p}
              href={"#" + p}
              aria-current={
                path === p ||
                (world >= 0 && p === "Worlds") ||
                ((eventIndex >= 0 || path === "Fifteenth") &&
                  p === "History") ||
                (article && p === "Stories") ||
                ((visual || change || map) && p === "Visuals")
                  ? "page"
                  : undefined
              }
            >
              {p}
            </a>
          ))}
        </nav>
        <div className="preferences">
          <Finder
            pages={pages}
            select={(id, measure) => {
              if (id) pick(id);
              else if (measure !== undefined) layer(measure);
              if (id || measure !== undefined) setYear(2022);
              search("");
            }}
          />
          <MotionControl />
          <button
            aria-label="Switch theme"
            onClick={() => {
              theme(!light);
              try {
                localStorage.setItem("atlas-theme", light ? "dark" : "light");
              } catch {}
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
            >
              {light ? (
                <path d="M19.5 15A8.5 8.5 0 0 1 9 4a8.6 8.6 0 1 0 10.5 11Z" />
              ) : (
                <>
                  <circle cx="12" cy="12" r="4.5" />
                  <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
                </>
              )}
            </svg>
          </button>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        {error && (
          <p role="alert">
            Some files failed to load.{" "}
            <button onClick={() => location.reload()}>Retry</button>
          </p>
        )}
        {home && (
          <>
            <Frontispiece
              catalog={catalog}
              data={data}
              index={front}
              layer={layerFront}
              pick={(id, y) => opening(id || selected, front, y)}
              read={setYear}
            />
            <a className="printLead" href="#Portraits">
              <div>
                <small className="eyebrow">THE PRINT ROOM</small>
                <h2>
                  A place, <em>in time.</em>
                </h2>
                <p>
                  Make a portrait of a country in a year you remember. Choose a
                  set of four histories and keep a print with the sources
                  attached.
                </p>
                <span>Create a portrait ↗</span>
              </div>
              <div className="portfolioPrints" aria-hidden="true">
                {home &&
                  ready &&
                  ["BRA", "JPN", "IND"].map((id) => (
                    <img
                      width="420"
                      height="525"
                      loading="lazy"
                      decoding="async"
                      key={id}
                      src={base + "/prints/" + id + ".webp"}
                      alt=""
                    />
                  ))}
              </div>
            </a>
            <a className="vizLead" href="#Visuals">
              <div>
                <small>THE DATA COLLECTION &nbsp; / &nbsp; 32 MEASURES</small>
                <h2>
                  What changes <em>together?</em>
                </h2>
                <p>
                  Follow a country through time. Plot GDP per person against
                  lifespan, compare generations or watch the rankings shift.
                </p>
                <span>Explore the visual studies ↗</span>
              </div>
              <div className="miniPlate">
                <Etching variant={6} />
              </div>
            </a>
            <a className="feature15" href="#Fifteenth">
              <div>
                <small>SPECIAL COLLECTION &nbsp; / &nbsp; 1401–1500</small>
                <h2>
                  Faith, ink and <em>empire.</em>
                </h2>
                <p>
                  Enter the fifteenth century through manuscripts, sacred art
                  and a merchant’s ledger.
                </p>
                <span>Open the reading room ↗</span>
              </div>
              {ready && <Triptych />}
            </a>
            <Collection />
            <section className="historyLead">
              <div className="sundial" aria-hidden="true">
                <Etching variant={0} />
              </div>
              <small>THE ARCHIVE &nbsp; / &nbsp; 3RD C. BCE — 2021</small>
              <h2>
                It began with <em>a shadow.</em>
              </h2>
              <p>
                How do you measure the Earth when you can only stand on one
                small part of it? Begin in Alexandria, then follow the thread
                from a scholar’s geometry to a camera in orbit.
              </p>
              <div className="row">
                <a href="#Event0">Read the first entry ↗</a>
                <a href="#History">Browse all {events.length} events →</a>
              </div>
            </section>
            {list}
            <section className="split callout">
              <h2>What changed in your lifetime?</h2>
              <div>
                <p>
                  Trace a single measure across three places, year by year. Look
                  for the gaps as well as the turning points.
                </p>
                <div className="row">
                  <a href="#Change">Then &amp; now · make a chart ↗</a>
                  <a href="#Compare">Open comparison studio ↗</a>
                </div>
              </div>
            </section>
          </>
        )}
        {path === "Stories" && list}
        {path === "Worlds" && <Collection />}
        {path === "History" && <History />}
        {path === "Fifteenth" && <Century />}
        {world >= 0 && (
          <World
            id={world}
            open={(i) => {
              layer(i);
              setYear(2022);
            }}
          />
        )}
        {eventIndex >= 0 && <EventPage index={eventIndex} />}
        {!home && needsSeries && !data && !error && (
          <p role="status">Loading observations…</p>
        )}
        {(map || change || visual) && (
          <div className="vizTabs" aria-label="Visual studies">
            {tabs.map(([route, label]) => (
              <a
                key={route}
                href={"#" + route}
                aria-current={path === route ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </div>
        )}
        {path === "Portraits" && catalog && (
          <Portraits
            key={query}
            query={query}
            catalog={catalog}
            open={opening}
          />
        )}
        {change && catalog && (
          <Change key={query} catalog={catalog} query={query} />
        )}
        {visual && catalog && (
          <Visuals
            key={path}
            path={path}
            initialPlace={selected}
            initialMetric={rankIndex}
            catalog={catalog}
            open={opening}
          />
        )}
        {(visual || change) && !catalog && !error && (
          <p role="status">Loading catalogue…</p>
        )}
        {code === researchCode && needsSeries && (
          <aside className="advisory">{advisory}</aside>
        )}
        {map && catalog && (
          <MotionMap
            catalog={catalog}
            data={data}
            index={mapIndex}
            layer={mapLayer}
            open={(id, y) => {
              layer(mapIndex);
              setYear(y);
              pick(id);
            }}
          />
        )}
        {catalog && c && (
          <>
            {path === "Explore" && (
              <>
                <div className="row">
                  <small>COUNTRY EXPLORER</small>
                  <select
                    aria-label="Country"
                    value={selected}
                    onChange={(e) => pick(e.target.value)}
                  >
                    {options(-1)}
                  </select>
                  {metric}
                </div>
                <section className="split">
                  <div>
                    <h2>{c.name}</h2>
                    <p>
                      {c.region} {c.capital && " / Capital · " + c.capital}
                    </p>
                    <h3>{labels[n]}</h3>
                    {data && (
                      <Trend
                        catalog={catalog}
                        data={data}
                        ids={[selected]}
                        year={year}
                        set={setYear}
                        unit={units[n]}
                      />
                    )}
                  </div>
                  {data && (
                    <Globe
                      catalog={catalog}
                      data={data}
                      active={selected}
                      year={year}
                      pick={pick}
                    />
                  )}
                </section>
                <div className="row">
                  <a className="cta" href="#Compare">
                    Compare places ↗
                  </a>
                  <a
                    href={printLink({
                      ...initial,
                      place: selected,
                      year,
                      set: collections.findIndex((group) =>
                        group.items.includes(n),
                      ),
                    })}
                  >
                    Create a portrait ↗
                  </a>
                  <a href={changeLink(catalog.indicators[n].code, [selected])}>
                    Then &amp; now ↗
                  </a>
                  <a href="#Rankings" onClick={() => rankLayer(n)}>
                    Rank this measure ↗
                  </a>
                  {storyMetrics.includes(n) && (
                    <a href={"#Story" + storyMetrics.indexOf(n)}>
                      Read a story →
                    </a>
                  )}
                </div>
                <h2>Profile · {year}</h2>
                <a href={base + "/api/v2/" + selected + ".json"}>
                  Open all annual series for {c.name} · JSON ↗
                </a>
                <p>
                  Each miniature chart runs from 1960 to 2025 on its own scale.
                  The gold marker follows your year. A break means no
                  displayable value.
                </p>
                {code !== researchCode &&
                  flagged(researchCode, selected, year) && (
                    <aside className="advisory">{advisory}</aside>
                  )}
                <div className="profile">
                  {labels.map((l, i) => (
                    <button
                      key={l}
                      onClick={() => {
                        layer(i);
                        window.scrollTo(0, 0);
                      }}
                    >
                      {l}
                      <strong>
                        {flagged(catalog.indicators[i].code, selected, year)
                          ? "Flagged"
                          : profile.value
                            ? fmt(
                                profile.value.values[
                                  catalog.indicators[i].code
                                ]?.[year],
                              )
                            : profile.failed
                              ? "Unavailable"
                              : "…"}
                      </strong>
                      <span>{units[i]}</span>
                      {profile.value && (
                        <Sparkline
                          series={
                            profile.value.values[catalog.indicators[i].code]
                          }
                          code={catalog.indicators[i].code}
                          id={selected}
                          year={year}
                        />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
            {path === "Compare" && (
              <>
                <small>COMPARISON STUDIO</small>
                <h2>Across borders</h2>
                <a className="compareViz" href="#Visuals">
                  Plot two measures together ↗
                </a>{" "}
                <a
                  className="compareViz"
                  href={changeLink(catalog.indicators[n].code, ids)}
                >
                  Make a shareable chart ↗
                </a>
                <div className="row">
                  {metric}
                  {ids.map((id, j) => (
                    <select
                      aria-label={"Place " + (j + 1)}
                      key={j}
                      value={id}
                      onChange={(e) =>
                        choose(
                          ids.map((k, i) => (i === j ? e.target.value : k)),
                        )
                      }
                    >
                      {options(j)}
                    </select>
                  ))}
                  <button
                    onClick={() =>
                      choose(
                        ids.length === 3
                          ? ids.slice(0, 2)
                          : [
                              ...ids,
                              ["WLD", "JPN", "IND"].find(
                                (k) => !ids.includes(k),
                              )!,
                            ],
                      )
                    }
                  >
                    {ids.length === 3 ? "Remove third" : "+ Add place"}
                  </button>
                </div>
                <h3>{labels[n]}</h3>
                <p>
                  Read the same year across all places. Check differences in
                  definitions and reporting before interpreting gaps.
                </p>
              </>
            )}
            {article && (
              <article>
                <small>STORY 0{story + 1} / CONNECTED WORLD</small>
                <h2>{article[0]}</h2>
                <h3>{article[1]}</h3>
                <p>{article[2]}</p>
                <p>{article[3]}</p>
              </article>
            )}
            {(article || path === "Compare") && data && (
              <div className="chart">
                <Trend
                  catalog={catalog}
                  data={data}
                  ids={article ? article.slice(5) : ids}
                  year={year}
                  set={setYear}
                  unit={units[n]}
                />
              </div>
            )}
            {article && (
              <article>
                <a href={"#" + worlds[[1, 1, 2, 3, 0, 2, 2, 1, 3][story]].name}>
                  Historical context &amp; experiment ↗
                </a>
                {story === 5 && (
                  <a className="storyFilm" href="#Ages">
                    Compare age structures ↗
                  </a>
                )}
                <a
                  href="#Rankings"
                  onClick={() => rankLayer(n)}
                  className="storyFilm"
                >
                  Watch the rankings ↗
                </a>
                {mapLayers.includes(n) && (
                  <a
                    href="#Motion"
                    className="storyFilm"
                    onClick={() => mapLayer(n)}
                  >
                    View the {labels[n].toLowerCase()} time lapse ↗
                  </a>
                )}
                <a
                  className="storyFilm"
                  href={changeLink(
                    catalog.indicators[n].code,
                    article.slice(5),
                  )}
                >
                  Compare years and save a chart ↗
                </a>
                <h3>Where the measure stops</h3>
                <p>{article[4]}</p>
                <div className="row">
                  <a
                    href="#Compare"
                    onClick={() => {
                      layer(n);
                      choose(article.slice(5));
                    }}
                  >
                    Try other countries ↗
                  </a>
                  <a href={"#Story" + ((story + 1) % stories.length)}>
                    Next story →
                  </a>
                </div>
              </article>
            )}
            {(article || path === "Compare" || path === "Explore") && (
              <Source catalog={catalog} index={n} />
            )}
            {path === "Data" && (
              <>
                <small>WORLD DEVELOPMENT INDICATORS</small>
                <h2>Data library</h2>
                <p>
                  {labels.length} indicators ·{" "}
                  {fmt(catalog.indicators.reduce((s, m) => s + m.count, 0))}{" "}
                  source observations ·{" "}
                  {Object.keys(catalog.countries).length - 1} economies and
                  World
                </p>
                <a className="centuryLink" href="#Fifteenth">
                  Historical collection · books and beliefs ↗
                </a>
                <input
                  type="search"
                  aria-label="Search indicators"
                  placeholder="Search by topic, code or source"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
                {catalog.indicators.map(
                  (m, i) =>
                    (labels[i] + m.name + m.source + m.code)
                      .toLowerCase()
                      .includes(q.trim().toLowerCase()) && (
                      <details key={m.code}>
                        <summary>
                          {labels[i]} · {m.first}–{m.last}
                        </summary>
                        <a href="#Explore" onClick={() => layer(i)}>
                          Map this indicator ↗
                        </a>
                        <a
                          className="dataAction"
                          href="#Rankings"
                          onClick={() => rankLayer(i)}
                        >
                          See the rankings ↗
                        </a>
                        {mapLayers.includes(i) && (
                          <a
                            className="dataAction"
                            href="#Motion"
                            onClick={() => mapLayer(i)}
                          >
                            Watch over time ↗
                          </a>
                        )}
                        <a
                          className="dataAction"
                          href={changeLink(m.code, ids)}
                        >
                          Compare years ↗
                        </a>
                        <Source index={i} catalog={catalog} />
                      </details>
                    ),
                )}
                {!q.trim() && <Population />}
                {!catalog.indicators.some((m, i) =>
                  (labels[i] + m.name + m.source + m.code)
                    .toLowerCase()
                    .includes(q.trim().toLowerCase()),
                ) && <p>No matching indicators.</p>}
              </>
            )}
            {path === "Methods" && (
              <article>
                <small>METHODS / {catalog.retrieved}</small>
                <h2>Follow the evidence</h2>
                <p>
                  We extract annual values from World Bank World Development
                  Indicators for 1960–2025. The snapshot includes{" "}
                  {Object.keys(catalog.countries).length - 1} economies and the
                  published World series. Coverage varies by indicator. The
                  World figure uses the producer’s aggregation.
                </p>
                <h3>What the colours mean</h3>
                <p>
                  Each year we sort available observations across reporting
                  geographies, including World where available. Four cut points
                  at the 20th, 40th, 60th and 80th percentiles form five colour
                  bands. Ties stay together. Colours show relative position and
                  can change even if a value stands still. Gold on the explorer
                  marks selection or hover. Homepage arcs are illustrative and
                  do not represent measured links.
                </p>
                <h3>Data quality</h3>
                <p>{advisory}</p>
                <h3>Comparing economies</h3>
                <p>
                  The relationship chart uses the overlapping publication years
                  of two measures. A dot needs two observations for the same
                  economy and year. No values are interpolated. The GDP axis can
                  use a base-ten logarithm. Rankings exclude the World aggregate
                  and economies without an observation that year. Equal values
                  share a rank and the next rank skips the tie. Regional groups
                  follow the current catalogue even for historical years.
                </p>
                <h3>Globe and country portraits</h3>
                <p>
                  The <a href="#Home">opening globe</a> groups population shares
                  into five fixed bands, with breaks at 20, 40, 60 and 80
                  percent. An exact break starts the higher band. The World
                  readout is the published aggregate. The moving arcs are
                  illustrative. The explorer uses annual fifths of reporting
                  economies and excludes World when setting thresholds.
                </p>
                <p>
                  <a href="#Portraits">Portraits</a> combine four series for one
                  place. Each line spans 1960 to the selected year on its own
                  vertical scale. An isolated point has no displayed value in
                  either adjacent year. We leave gaps for missing or withheld
                  readings. The centre marker uses the supplied capital
                  coordinates. Without those coordinates we centre on the mapped
                  shape where available. Every print uses the current boundary
                  file, including prints for earlier years.
                </p>
                <h3>Then &amp; now</h3>
                <p>
                  Each small chart starts at zero and shares a scale with the
                  other selected places. The printed change subtracts the first
                  observation from the last using stored precision. Percentages
                  are compared in percentage points. If either endpoint is
                  missing or flagged we leave the change blank in the export.
                  The comparison CSV marks those gaps explicitly. Original
                  series downloads preserve the source numbers.
                </p>
                <h3>Time-lapse maps</h3>
                <p>
                  The <a href="#Motion">animated maps</a> use a fixed scale from
                  0 to 100 percent. Each dot samples a polygon on a Natural
                  Earth projection. Dots show land, so a large country covers
                  more space regardless of population. A dot carries the
                  national value for that year. The place menu includes
                  economies too small for the grid. Colours fade between
                  observations for readability. The numerical readouts always
                  use reported years.
                </p>
                <h3>From source to screen</h3>
                <p>
                  We parse published figures as numbers, keep missing years
                  empty, and round for display. These series include estimates
                  and modelled values. We preserve published totals and do not
                  classify individual entries as direct measurements. The chart
                  table and CSV expose stored precision. The CSV omits missing
                  observations.
                </p>
                <p>
                  Stories and historical entries are AI-assisted editorial
                  interpretations. Historical entries link to individual
                  references. The five experiments use illustrative assumptions
                  and are separate from the statistical series. Each story links
                  the underlying series. Descriptive changes cannot establish
                  causation.
                </p>
                <p>
                  Country names and capitals follow the{" "}
                  <a href="https://api.worldbank.org/v2/country?format=json&per_page=500">
                    World Bank directory
                  </a>
                  . Simplified{" "}
                  <a href="https://www.naturalearthdata.com/">Natural Earth</a>{" "}
                  boundaries via world-atlas are illustrative. The globe draws
                  the 1:110m preview while moving, then restores the 1:50m
                  boundaries used for selection. Use the country menu for tiny
                  or unmatched territories. The map matches 214 economy codes.
                  Use the menu for the Channel Islands, Gibraltar and Tuvalu.{" "}
                  <a href={base + "/api/v2/geography.json"}>
                    Inspect the boundary audit ↗
                  </a>
                </p>
                <h3>Books, beliefs and historical estimates</h3>
                <p>
                  The <a href="#Fifteenth">fifteenth-century collection</a>{" "}
                  distinguishes religious narratives from the dates of their
                  surviving witnesses. The archive groups uncertain dates by
                  period. The historical population chart uses published
                  reconstructions as compiled by the US Census Bureau. It is
                  independent of World Development Indicators. No religious
                  population shares are inferred from objects or manuscripts.
                </p>
                <h3>Public data API</h3>
                <p>
                  Read the <a href={base + "/api/v2/index.json"}>catalogue</a>{" "}
                  and replace IND in the{" "}
                  <a href={base + "/api/v2/IND.json"}>India example</a> with any
                  listed economy code. Each indicator maps calendar years to
                  values or null. The files are static and require no key.
                </p>
                <a href={base + "/data/index.json"}>Open source manifest ↗</a>
              </article>
            )}
          </>
        )}
        {path === "About" && (
          <article>
            <small>THE WORLD, EXPLAINED.</small>
            <h2>
              Understand more.
              <br />
              <em>See further.</em>
            </h2>
            <p>
              ATLAS is an independent open-source digital observatory founded by
              Mohammad Hammad Faridi. We start with questions people can test
              themselves.
            </p>
            <p>
              Connected World asks how the systems supporting modern
              civilisation reach people. Explore Earth, Infrastructure,
              Humanity, Intelligence and Discovery through the collection and
              its historical archive.
            </p>
            <h3>Why I built ATLAS</h3>
            <p>
              I started ATLAS just because I felt like making it. I had nothing
              particular in mind. Then I found myself wondering what a place
              would look like if I could turn the clock back. How many people
              were online in India in 2000? What would the same chart look like
              for Japan?
            </p>
            <p>
              One question kept leading to another. That’s why you can move a
              year, change a country and open the source behind a number.
            </p>
            <p>Mohammad Hammad Faridi · Founder</p>
            <p>
              <a href="#Change">Try Then &amp; now →</a> &nbsp;{" "}
              <a href={github + "/blob/main/docs/project-report.md"}>
                Read the project report ↗
              </a>
            </p>
            <p>ATLAS has no institutional affiliation or endorsement.</p>
            <a href={github + "/issues"}>
              Contact the project or report a correction ↗
            </a>
          </article>
        )}
      </main>
      <footer>
        <small>ATLAS / The World, Explained.</small>
        <a href="#Methods">Sources & methods</a>
        <a href="#About">About ATLAS</a>
        <a href={github}>GitHub ↗</a>
      </footer>
    </div>
  );
}

function Triptych() {
  const el = useRef<HTMLDivElement>(null);
  const [near, show] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          show(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px" },
    );
    observer.observe(el.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={el} className="triptych">
      {near &&
        [317618, 455250, 453337].map((n) => (
          <img
            key={n}
            src={base + "/folios/" + n + ".jpg"}
            loading="lazy"
            alt=""
          />
        ))}
    </div>
  );
}
