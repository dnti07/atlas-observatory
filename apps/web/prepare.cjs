const iso = require("i18n-iso-countries");
function assignCodes(map) {
  for (const f of map.objects.countries.geometries)
    f.properties.code =
      iso.numericToAlpha3(f.id || "") || { Kosovo: "XKX" }[f.properties.name];
  return map;
}
const world = assignCodes(require("world-atlas/countries-50m.json"));
require("fs").writeFileSync("public/world.json", JSON.stringify(world));
const fs = require("fs");
const index = require("./public/data/index.json");
const dir = "public/api/v2";
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
  dir + "/index.json",
  JSON.stringify({ ...index, format: "{economy code}.json", version: 2 }),
);
const series = index.indicators.map((m) => [
  m.code,
  require("./public/data/" + m.code + ".json"),
]);
for (const [code, geography] of Object.entries(index.countries)) {
  const values = Object.fromEntries(
    series.map(([key, d]) => [
      key,
      Object.fromEntries(
        Array.from({ length: index.endYear - index.startYear + 1 }, (_, i) => [
          index.startYear + i,
          d[code]?.[i] ?? null,
        ]),
      ),
    ]),
  );
  fs.writeFileSync(
    dir + "/" + code + ".json",
    JSON.stringify({
      code,
      geography,
      source: "World Bank WDI",
      license: "CC BY 4.0",
      retrieved: index.retrieved,
      metadata: "index.json",
      values,
    }),
  );
}
const shapes = world.objects.countries.geometries.map((f) => f.properties);
const menuOnly = Object.keys(index.countries).filter(
  (id) => id !== "WLD" && !shapes.some((f) => f.code === id),
);
const unmatched = shapes
  .filter((f) => !index.countries[f.code])
  .map((f) => f.name);
const matched = Object.keys(index.countries).length - 1 - menuOnly.length;
fs.writeFileSync(
  dir + "/geography.json",
  JSON.stringify({ matched, menuOnly, unmatched }, null, 2),
);
if (menuOnly.sort().join(",") !== "CHI,GIB,TUV")
  throw Error("Review geographic coverage before publishing");
fs.copyFileSync("../../docs/connected-world.jpg", "public/connected-world.jpg");
fs.writeFileSync(
  dir + "/dots.json",
  JSON.stringify(require("./dot-map.cjs")(world, index.countries)),
);
fs.writeFileSync(
  dir + "/preview.json",
  JSON.stringify(assignCodes(require("world-atlas/countries-110m.json"))),
);
