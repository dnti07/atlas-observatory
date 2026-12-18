import { fmt } from "./core";
import "./illustration.css";

const ticks = Array.from(
  { length: 51 },
  (_, i) => "M" + (10 + i * 10) + " 4v" + (i % 5 === 0 ? 8 : 3),
).join("");
const label = [
  "Distance along a meridian",
  "Optical cable, return path",
  "1,000 groups of 10 births",
  "Four-bit register",
  "Wavelength comparison",
];
export default function Illustration({ id, v }: { id: number; v: number }) {
  const Picture = [Meridian, Cable, Cohort, Register, Spectrum][id];
  return (
    <svg
      className="study"
      viewBox="0 0 520 254"
      role="img"
      aria-label={label[id]}
      data-value={v}
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <linearGradient id="depth" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#74b5ca" stopOpacity=".34" />
          <stop offset="1" stopColor="#132234" stopOpacity=".25" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#fff5c9" stopOpacity=".7" />
          <stop offset="1" stopColor="#dda74e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={ticks} opacity=".54" />
      <Picture v={v} />
    </svg>
  );
}
type Input = { v: number };
function Meridian({ v }: Input) {
  const rad = (v * Math.PI) / 180,
    r = 630,
    h = 90;
  const x = 92 + r * Math.sin(rad),
    y = 785 - r * Math.cos(rad);
  const tipX = x + h * Math.sin(rad),
    tipY = y - h * Math.cos(rad);
  const arc = (radius: number) =>
    "M92 " +
    (785 - radius) +
    " A" +
    radius +
    " " +
    radius +
    " 0 0 1 " +
    (92 + Math.sin(rad) * radius) +
    " " +
    (785 - Math.cos(rad) * radius);
  return (
    <>
      <g stroke="#afdaed" opacity=".27">
        {[40, 92, 144, 196, 248, 300, 352, 404, 456].map((t) => (
          <path key={t} d={"M" + t + " 52v131m-4 -8l4 8 4 -8"} />
        ))}
      </g>
      <text x="36" y="40">
        Parallel sunlight
      </text>
      <circle cx="92" cy="785" r={r} fill="url(#depth)" stroke="#c1dbed" />
      <g opacity=".35" stroke="#9bcedc">
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx="92" cy="785" r={r - 9 * (i + 1)} />
        ))}
        {Array.from({ length: 25 }, (_, i) => (
          <path
            key={i}
            d="M92 155V268"
            transform={"rotate(" + (i * 2 - 8) + " 92 785)"}
          />
        ))}
      </g>
      <path d="M92 155V65" strokeWidth="4" />
      <path d={"M" + x + " " + y + "L" + tipX + " " + tipY} strokeWidth="4" />
      <path
        d={"M" + tipX + " " + tipY + "V" + (y + (tipX - x) * Math.tan(rad))}
        stroke="#fffad4"
        strokeDasharray="4 4"
      />
      <path d={arc(r)} strokeWidth="5" />
      <circle cx="92" cy="155" r="5" fill="#fff" />
      <circle cx={x} cy={y} r="5" fill="#fff" />
      <text x="36" y="232">
        Arc · 800 km
      </text>
      <g transform="translate(413 108)">
        <circle r="64" strokeDasharray="1 4" />
        <path d="M0 50V-48 M-16 -40H16" opacity=".5" />
        <path
          d="M0 50V-48"
          strokeWidth="2"
          transform={"rotate(" + v + " 0 50)"}
        />
        <path
          d={
            "M0 -20 A70 70 0 0 1 " +
            70 * Math.sin(rad) +
            " " +
            (50 - 70 * Math.cos(rad))
          }
          strokeWidth="4"
          stroke="#fff"
        />
        <text x="0" y="98" textAnchor="middle">
          {fmt(v)}°
        </text>
      </g>
    </>
  );
}
const route =
  "M42 79 C65 80 73 176 130 182 S227 151 285 174 S394 193 417 145 S449 78 478 79";
function Cable({ v }: Input) {
  return (
    <>
      <text x="17" y="42">
        Send
      </text>
      <text x="503" y="42" textAnchor="end">
        Receive
      </text>
      <text x="260" y="232" textAnchor="middle">
        {fmt(v)} km · schematic
      </text>
      <path fill="url(#depth)" stroke="none" d="M0 88H520V208H0Z" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d={"M0 " + (91 + i * 11) + "q13 -5 26 0" + "t26 0".repeat(19)}
          stroke="#afdef6"
          opacity={0.55 - i * 0.065}
        />
      ))}
      <path
        d="M0 68H48C77 85 80 171 142 175S210 143 286 166S388 187 408 142S440 75 472 66H520V213H0Z"
        fill="#0a1621"
        stroke="none"
      />
      <g stroke="#ba986a" opacity=".5">
        {Array.from({ length: 6 }, (_, i) => (
          <path
            d={route}
            transform={"translate(0 " + (5 + i * 4) + ")"}
            key={i}
          />
        ))}
      </g>
      <path d={route} strokeWidth="3" stroke="#e6c78c" />
      <path
        d={route}
        className="signal"
        strokeWidth="5"
        strokeLinecap="round"
        stroke="#fffbe9"
        pathLength="100"
        strokeDasharray="4 150"
        style={{ animationDuration: 0.6 + v / 5200 + "s" }}
      />
      {[42, 478].map((x) => (
        <g key={x} transform={"translate(" + x + " 79)"}>
          <circle r="24" fill="url(#light)" stroke="none" />
          <circle r="5" fill="#fff6d4" />
          <path d="M-8 -15V-24H8V-15 M0 -24V-30" />
        </g>
      ))}
    </>
  );
}
function Cohort({ v }: Input) {
  const bottom = Math.floor(v / 50),
    count = v % 50;
  return (
    <>
      <defs>
        <pattern
          id="births"
          width="10"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5" cy="4.5" r="3" fill="#a7d9e9" stroke="none" />
        </pattern>
        <pattern id="lost" width="10" height="9" patternUnits="userSpaceOnUse">
          <path d="M2 7L8 2" stroke="#eac481" strokeWidth="2" />
        </pattern>
      </defs>
      <g transform="translate(10 27)">
        <rect width="500" height="180" fill="url(#births)" stroke="none" />
        <rect
          x="0"
          y={180 - bottom * 9}
          width="500"
          height={bottom * 9}
          fill="#111d29"
          stroke="none"
        />
        <rect
          x="0"
          y={171 - bottom * 9}
          width={count * 10}
          height="9"
          fill="#111d29"
          stroke="none"
        />
        <rect
          x="0"
          y={180 - bottom * 9}
          width="500"
          height={bottom * 9}
          fill="url(#lost)"
          stroke="none"
        />
        <rect
          x="0"
          y={171 - bottom * 9}
          width={count * 10}
          height="9"
          fill="url(#lost)"
          stroke="none"
        />
      </g>
      <circle cx="18" cy="232" r="4" fill="#a7d9e9" stroke="none" />
      <text x="33" y="237">
        10 survivors
      </text>
      <path d="M315 236l10 -9" strokeWidth="2" />
      <text x="339" y="237">
        10 deaths
      </text>
    </>
  );
}
function Register({ v }: Input) {
  return (
    <>
      {[8, 4, 2, 1].map((bit, i) => {
        const on = !!(bit & v);
        return (
          <g
            key={bit}
            transform={"translate(" + (65 + 130 * i) + " 108)"}
            className={on ? "enabled" : "idle"}
          >
            <rect
              x="-43"
              y="-45"
              width="86"
              height="90"
              rx="6"
              fill={on ? "#e6be8726" : "#0a121d"}
            />
            <path d="M-51 -30h8m-8 20h8m-8 20h8m-8 20h8 M51 -30h-8m8 20h-8m8 20h-8m8 20h-8 M0 45v32" />
            {on && (
              <path
                className="charge"
                d="M0 45v32"
                strokeWidth="4"
                stroke="#fff0b5"
                strokeDasharray="6 26"
              />
            )}
            <circle cy="78" r="5" fill="currentColor" />
            <path d="M-29 -45v-11H-5v-19M29 -45v-11H5v-19" />
            <circle cy="-76" r="4" fill="currentColor" />
            <text y="21" textAnchor="middle" className="bit">
              {on ? 1 : 0}
            </text>
            <text y="120" textAnchor="middle">
              {bit} × {on ? 1 : 0}
            </text>
          </g>
        );
      })}
    </>
  );
}
function wave(z: number, centre: number) {
  return Array.from({ length: 241 }, (_, i) => {
    const y = centre - 22 * Math.sin((2 * Math.PI * i) / (20 * (1 + z)));
    return (i === 0 ? "M" : "L") + (20 + 2 * i) + " " + y.toFixed(2);
  }).join("");
}
function Spectrum({ v }: Input) {
  return (
    <>
      <text x="20" y="43">
        Emitted · 500 nm
      </text>
      <text x="20" y="156">
        Observed · {fmt(500 * (1 + v))} nm
      </text>
      <path d="M20 85H500M20 200H500" strokeDasharray="3 5" opacity=".58" />
      {[0, v].map((z, i) => (
        <g key={i} stroke={i ? "#ffd99b" : "#99e2ef"}>
          <path d={wave(z, 85 + i * 115)} strokeWidth="2" />
          <path
            className="crest"
            d={wave(z, 85 + i * 115)}
            pathLength="100"
            strokeDasharray="3 22"
            strokeWidth="3"
            stroke="#fff"
          />
        </g>
      ))}
    </>
  );
}
