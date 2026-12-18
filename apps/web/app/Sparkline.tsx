import { useMemo } from "react";
import { trace } from "./analysis";
import { flagged } from "./quality";
import { years } from "./core";

export function Sparkline({
  series,
  id,
  code,
  year,
}: {
  series: Record<number, number | null>;
  id: string;
  code: string;
  year: number;
}) {
  const { points, path } = useMemo(() => {
    const values = years.map((y) =>
      flagged(code, id, y) ? null : (series?.[y] ?? null),
    );
    const reported = values.filter((x) => x != null);
    const peak = Math.max(1, ...reported);
    const points = values.map<[number, number] | null>((v, i) =>
      v == null ? null : [3 + i * 3, 39 - (35 * v) / peak],
    );
    return { points, path: trace(points) };
  }, [series, code, id]);
  const focus = points[year - 1960];
  return (
    <svg viewBox="0 0 201 44" className="spark" aria-hidden="true">
      <path d="M3 39H198" stroke="var(--line)" />
      <path d={path} stroke="var(--ice)" strokeWidth="1.4" fill="none" />
      {points.map((p, i) =>
        p && !points[i - 1] && !points[i + 1] ? (
          <circle key={i} cx={p[0]} cy={p[1]} r="1.55" fill="var(--ice)" />
        ) : null,
      )}
      <path
        stroke="var(--gold)"
        opacity=".65"
        d={"M" + (3 + (year - 1960) * 3) + " 0v43"}
      />
      {focus && <circle cx={focus[0]} cy={focus[1]} r="3" fill="var(--gold)" />}
    </svg>
  );
}
