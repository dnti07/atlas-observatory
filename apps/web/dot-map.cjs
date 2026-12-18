// Sample a regular grid in projected space. Each dot carries its polygon's
// economy code. Equal spacing on the page implies neither equal area nor population.
const { geoNaturalEarth1, geoPath, geoGraticule } = require("d3-geo");
const { feature } = require("topojson-client");

module.exports = function dotMap(world, countries) {
  const sphere = { type: "Sphere" };
  const projection = geoNaturalEarth1().fitExtent(
    [
      [5, 5],
      [1095, 555],
    ],
    sphere,
  );
  const shapes = feature(world, world.objects.countries);
  const points = {};
  const columns = 220;
  let rows;
  let last, first;
  const codes = new Set();
  // Use the even-odd fill rule within each projected polygon, including holes.
  const trace = geoPath(projection, {
    moveTo(x, y) {
      first = last = [x, y];
    },
    lineTo(x, y) {
      const [u, v] = last;
      last = [x, y];
      for (
        let row = Math.ceil((Math.min(y, v) - 2.5) / 5);
        row < (Math.max(y, v) - 2.5) / 5;
        row++
      ) {
        const Y = 5 * row + 2.5;
        rows[row].push(u + ((Y - v) * (x - u)) / (y - v));
      }
    },
    closePath() {
      this.lineTo(...first);
    },
  });
  for (const f of shapes.features) {
    const code = countries[f.properties.code] ? f.properties.code : "other";
    rows = Array.from({ length: 112 }, () => []);
    trace(f);
    const pts = (points[code] ??= []);
    rows.forEach((line, row) => {
      line.sort((a, b) => a - b);
      if (line.length % 2) throw Error("Broken polygon for " + code);
      for (let k = 0; k < line.length; k += 2) {
        for (
          let col = Math.ceil((line[k] - 2.5) / 5);
          col < (line[k + 1] - 2.5) / 5;
          col++
        ) {
          const index = row * columns + col;
          if (!codes.has(index)) {
            pts.push(index);
            codes.add(index);
          }
        }
      }
    });
    if (!pts.length) delete points[code];
  }
  const path = geoPath(projection).digits(1);
  const grid = geoGraticule().step([30, 30]).precision(5)();
  if (!points.IND || !points.BRA || !points.JPN)
    throw Error("Check map projection");
  return { points, grid: path(grid), frame: path(sphere) };
};
