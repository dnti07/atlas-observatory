import { geoCentroid, geoGraticule, geoOrthographic, geoPath } from "d3-geo";
import type { Catalog } from "./core";
import type { Geography } from "./globeDraw";
import { type Plate, type Reading, collections, themes } from "./portrait";

const grid = geoGraticule().step([15, 15])();
const tau = Math.PI * 2;
const fonts = [
  '400 32px "Instrument Serif"',
  'italic 32px "Instrument Serif"',
  '400 15px "IBM Plex Mono"',
  "400 16px Inter",
];
export function typeset() {
  return Promise.all(fonts.map((f) => document.fonts.load(f)));
}

// Map and paper are independent of year. Reuse this bitmap while scrubbing.
export function engraving(c: Catalog, land: Geography, p: Plate) {
  const underlay = document.createElement("canvas");
  underlay.width = 2000;
  underlay.height = 2500;
  const g = underlay.getContext("2d")!;
  g.scale(2, 2);
  const t = themes[p.style],
    country = c.countries[p.place];
  const shape = land.fine.find((f) => f.properties?.code === p.place);
  const capital: [number, number] | null =
    country.lon && country.lat ? [+country.lon, +country.lat] : null;
  const [lon, lat] = capital ?? (shape ? geoCentroid(shape) : [25, 21]);
  const scale = 250;
  const projection = geoOrthographic()
    .translate([500, 480])
    .scale(scale)
    .rotate([-lon, -lat]);
  const path = geoPath(projection, g);
  g.fillStyle = t.paper;
  g.fillRect(0, 0, 1000, 1250);
  const shade = g.createRadialGradient(500, 425, 40, 500, 425, 645);
  shade.addColorStop(0, t.land + "72");
  shade.addColorStop(1, t.paper + "00");
  g.fillStyle = shade;
  g.fillRect(0, 0, 1000, 830);
  g.lineWidth = 1;
  g.strokeStyle = t.gold + "80";
  g.strokeRect(28, 28, 944, 1194);
  g.strokeStyle = t.gold + "40";
  g.strokeRect(34, 34, 932, 1182);
  const rule = (x: number, y: number, u: number, v: number, color: string) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.strokeStyle = color;
    g.stroke();
  };
  const ring = (radius: number, color: string) => {
    g.beginPath();
    g.arc(500, 480, radius, 0, tau);
    g.strokeStyle = color;
    g.stroke();
  };
  ring(259, t.gold + "aa");
  ring(278, t.gold + "66");
  for (let j = 0; j < 360; j++) {
    const a = (j * tau) / 360,
      s = Math.sin(a),
      co = Math.cos(a),
      r = j % 15 === 0 ? 281 : j % 5 === 0 ? 273 : 268;
    rule(
      500 + 262 * s,
      480 + 262 * co,
      500 + r * s,
      480 + r * co,
      t.gold + (j % 5 ? "65" : "dd"),
    );
  }
  for (const slope of [-0.53, 0.53]) {
    g.beginPath();
    g.ellipse(500, 480, 426, 115, slope, 0, tau);
    g.strokeStyle = t.gold + "55";
    g.stroke();
  }
  rule(80, 480, 182, 480, t.gold + "55");
  rule(818, 480, 920, 480, t.gold + "55");
  const ocean = g.createRadialGradient(430, 360, 0, 500, 480, scale);
  ocean.addColorStop(0, t.land);
  ocean.addColorStop(0.76, t.sea);
  ocean.addColorStop(1, t.paper);
  g.beginPath();
  g.arc(500, 480, scale, 0, tau);
  g.fillStyle = ocean;
  g.fill();
  g.save();
  g.clip();
  // Meridians, borders and the selected place all use the same projection.
  g.beginPath();
  path(grid);
  g.lineWidth = 0.8;
  g.strokeStyle = t.muted + "85";
  g.stroke();
  for (const f of land.fine) {
    if (f === shape) continue;
    g.beginPath();
    path(f);
    g.fillStyle = t.land;
    g.fill();
    g.strokeStyle = t.paper;
    g.lineWidth = 0.75;
    g.stroke();
  }
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.lineWidth = 0.55;
  for (let k = -550; k < 600; k += 4)
    rule(250, 480 + k + 230, 750, 480 + k - 230, t.muted + "46");
  g.restore();
  const shadow = g.createRadialGradient(430, 400, 100, 500, 480, 250);
  shadow.addColorStop(0, t.paper + "00");
  shadow.addColorStop(0.9, t.paper + "60");
  shadow.addColorStop(1, t.muted + "80");
  g.fillStyle = shadow;
  g.fillRect(245, 225, 510, 510);
  if (shape) {
    g.beginPath();
    path(shape);
    g.fillStyle = t.gold;
    g.fill();
    g.strokeStyle = t.ink;
    g.lineWidth = 1.2;
    g.stroke();
  }
  if (capital) {
    for (const [r, col] of [
      [8, t.ink],
      [6, t.paper],
      [3, t.gold],
    ] as const) {
      g.beginPath();
      g.arc(500, 480, r, 0, tau);
      g.fillStyle = col;
      g.fill();
    }
  }
  g.restore();
  ring(250, t.muted);
  const mono = (
    s: string,
    x: number,
    y: number,
    align: CanvasTextAlign = "center",
    color = t.muted,
  ) => {
    g.fillStyle = color;
    g.textAlign = align;
    g.font = '16px "IBM Plex Mono",monospace';
    g.fillText(s, x, y, 850);
  };
  for (const [letter, x, y] of [
    ["W", 200, 486],
    ["E", 800, 486],
  ] as const)
    mono(letter, x, y, "center", t.gold);
  mono(
    "A T L A S    /    C O N N E C T E D   W O R L D",
    67,
    80,
    "left",
    t.gold,
  );
  mono(p.place, 932, 80, "right", t.gold);
  g.fillStyle = t.ink;
  g.font = 'italic 91px "Instrument Serif",serif';
  g.textAlign = "center";
  g.fillText(country.name, 500, 155, 850);
  mono(country.region.toUpperCase(), 500, 183);
  const note =
    p.place === "WLD"
      ? "World aggregate"
      : !shape && !capital
        ? "Locator unavailable · world view"
        : !shape
          ? "Capital only · no matched outline"
          : capital
            ? "Capital · " + country.capital
            : "Outline · no capital marker";
  mono(note, 500, 787);
  rule(66, 811, 934, 811, t.gold + "99");
  rule(66, 886, 934, 886, t.gold + "50");
  rule(66, 1003, 934, 1003, t.gold + "50");
  rule(500, 899, 500, 1107, t.gold + "50");
  rule(66, 1123, 934, 1123, t.gold + "99");
  mono(
    "WORLD BANK WDI  /  CC BY 4.0  /  " +
      c.retrieved +
      "    ·    NATURAL EARTH",
    67,
    1181,
    "left",
  );
  mono(
    "dnti07.github.io/atlas-observatory/#Portraits",
    67,
    1204,
    "left",
    t.gold,
  );
  return underlay;
}
export function paint(
  out: HTMLCanvasElement,
  base: HTMLCanvasElement,
  p: Plate,
  rows: Reading[],
) {
  const g = out.getContext("2d")!,
    t = themes[p.style];
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(base, 0, 0);
  g.scale(2, 2);
  g.fillStyle = t.ink;
  g.textAlign = "left";
  g.font = '44px "Instrument Serif",serif';
  g.fillText(collections[p.set].title, 66, 863, 450);
  g.textAlign = "right";
  g.fillStyle = t.gold;
  g.font = '52px "Instrument Serif",serif';
  g.fillText(String(p.year), 934, 864);
  g.font = '15px "IBM Plex Mono",monospace';
  g.fillStyle = t.muted;
  g.fillText("Individual scales  ·  1960–" + p.year, 816, 859);
  rows.forEach(({ label, display, unit, history, value }, i) => {
    const x = i % 2 ? 527 : 66,
      y = 916 + Math.floor(i / 2) * 116;
    g.font = "20px Inter,sans-serif";
    g.fillStyle = t.ink;
    g.textAlign = "left";
    g.fillText(label.replace("₂", "2"), x, y, 400);
    g.font = '40px "Instrument Serif",serif';
    g.fillStyle = t.gold;
    g.fillText(display, x, y + 43, 227);
    g.font = '16px "IBM Plex Mono",monospace';
    g.fillStyle = t.muted;
    g.fillText(unit.replace("₂", "2"), x, y + 70, 392);
    const valid = history.filter((v): v is number => v !== null);
    if (!valid.length) return;
    const min = Math.min(...valid),
      max = Math.max(...valid);
    g.lineWidth = 2;
    g.strokeStyle = t.muted;
    g.beginPath();
    history.forEach((v, j) => {
      if (v === null) return;
      const u = x + 244 + (j / Math.max(1, history.length - 1)) * 157;
      const w = y + 43 - (min === max ? 17 : (34 * (v - min)) / (max - min));
      if (history[j - 1] == null) g.moveTo(u, w);
      else g.lineTo(u, w);
      if (
        (history[j - 1] == null && history[j + 1] == null) ||
        j === history.length - 1
      ) {
        g.save();
        g.fillStyle =
          value !== null && j === history.length - 1 ? t.gold : t.muted;
        const dot = new Path2D();
        dot.arc(u, w, 3.25, 0, tau);
        g.fill(dot);
        g.restore();
      }
    });
    g.stroke();
  });
  g.font = '15px "IBM Plex Mono",monospace';
  g.fillStyle = t.muted;
  g.textAlign = "left";
  g.fillText(rows.map((row) => row.metric.code).join("   /   "), 66, 1157, 868);
}
