const world = require("world-atlas/countries-50m.json");
const iso = require("i18n-iso-countries");
for (const f of world.objects.countries.geometries)
  f.properties.code =
    iso.numericToAlpha3(f.id || "") || { Kosovo: "XKX" }[f.properties.name];
require("fs").writeFileSync("public/world.json", JSON.stringify(world));
