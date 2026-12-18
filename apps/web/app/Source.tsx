import { advisory, researchCode } from "./quality";
import { Catalog, Data, csv } from "./core";
import { resource } from "./resources";
import { limits, units } from "./stories";
import { useState } from "react";
export default function Source({
  catalog,
  index,
}: {
  catalog: Catalog;
  index: number;
}) {
  const m = catalog.indicators[index],
    [error, fail] = useState(false);
  async function download() {
    try {
      const data = await resource<Data>("data/" + m.code);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([csv(data, m, catalog.retrieved)], { type: "text/csv" }),
      );
      a.download = m.code + "-" + catalog.retrieved + ".csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch {
      fail(true);
    }
  }
  return (
    <article className="source">
      <small>
        {m.code} · {units[index]}
      </small>
      <h3>{m.name}</h3>
      <p>{m.definition}</p>
      {m.code === researchCode && <p className="advisory">{advisory}</p>}
      <p>
        <b>Reading the figures</b> · {limits[index]}
      </p>
      <p>
        {m.coverage} reporting geographies including any world series ·{" "}
        {m.first}–{m.last} · {m.count.toLocaleString("en-US")} values
      </p>
      <details>
        <summary>Producer, provenance and limitations</summary>
        <p>{m.source}</p>
        <p>{m.limit || limits[index]}</p>
        <p>
          World Bank WDI · updated {m.updated} · retrieved {catalog.retrieved} ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">{m.license}</a>
        </p>
        <p>Snapshot SHA-256 · {m.sha256}</p>
        <a href={m.url}>Original ZIP ↗</a>
      </details>
      <div className="row">
        <button onClick={download}>Download CSV ↓</button>
        <a href={"https://data.worldbank.org/indicator/" + m.code}>
          World Bank ↗
        </a>
      </div>
      {error && <p role="alert">Download failed. Try the source ZIP.</p>}
    </article>
  );
}
