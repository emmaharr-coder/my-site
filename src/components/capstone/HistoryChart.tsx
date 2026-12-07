type Day = { shop: number; patrick: number; cars: number };

function isDay(row: unknown): row is Day {
  if (!row || typeof row !== "object") return false;
  const r = row as Record<string, unknown>;
  return typeof r.shop === "number" && typeof r.patrick === "number" && typeof r.cars === "number";
}

/**
 * One dot per past day. Rows are shop × whether Patrick was there.
 * Dots that share a car count stack so none of them disappear.
 */
export function HistoryChart({ history }: { history: unknown[] }) {
  const days = history.filter(isDay);
  if (days.length === 0) {
    return <figure data-capstone="all-data-chart" data-points={history.length} />;
  }
  const groups = new Map<string, Day[]>();
  for (const day of days) {
    const key = `${day.shop}:${day.patrick}`;
    const list = groups.get(key) ?? [];
    list.push(day);
    groups.set(key, list);
  }
  const ordered = [...groups.entries()].sort((a, b) => {
    const [shopA, patA] = a[0].split(":").map(Number);
    const [shopB, patB] = b[0].split(":").map(Number);
    return shopA - shopB || patB - patA;
  });

  const cars = days.map((d) => d.cars);
  const lo = Math.min(...cars) - 1;
  const hi = Math.max(...cars) + 1;
  const span = hi - lo || 1;

  const W = 680;
  const labelW = 176;
  const padR = 16;
  const axisH = 22;
  const bandH = 48;
  const H = ordered.length * bandH + axisH + 8;
  const plotW = W - labelW - padR;
  const xOf = (v: number) => labelW + ((v - lo) / span) * plotW;

  return (
    <figure data-capstone="all-data-chart" data-points={history.length} className="mt-4">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="w-full rounded-lg border border-line bg-surface">
        {ordered.map(([key, rows], gi) => {
          const [shop, patrick] = key.split(":").map(Number);
          const y0 = 8 + gi * bandH;
          const byCars = new Map<number, number>();
          for (const row of rows) byCars.set(row.cars, (byCars.get(row.cars) ?? 0) + 1);
          const maxStack = Math.max(...byCars.values());
          const step = Math.min(7, (bandH - 14) / maxStack);
          const seen = new Map<number, number>();
          return (
            <g key={key}>
              <text x={12} y={y0 + bandH / 2 + 4} fill="var(--ink)" fontSize="13">
                {`Shop ${shop}, ${patrick === 1 ? "with Patrick" : "without Patrick"}`}
              </text>
              <line
                x1={labelW}
                x2={W - padR}
                y1={y0 + bandH / 2}
                y2={y0 + bandH / 2}
                stroke="var(--line)"
              />
              {rows.map((row, i) => {
                const n = byCars.get(row.cars) ?? 1;
                const k = seen.get(row.cars) ?? 0;
                seen.set(row.cars, k + 1);
                const y = y0 + bandH / 2 + (k - (n - 1) / 2) * step;
                return (
                  <circle
                    key={i}
                    cx={xOf(row.cars)}
                    cy={y}
                    r={3.5}
                    fill={patrick === 1 ? "var(--accent)" : "var(--ink)"}
                    opacity={patrick === 1 ? 0.9 : 0.4}
                  />
                );
              })}
            </g>
          );
        })}
        <text x={labelW} y={H - 6} fill="var(--muted)" fontSize="12">
          {Math.round(lo)}
        </text>
        <text x={W - padR} y={H - 6} textAnchor="end" fill="var(--muted)" fontSize="12">
          {Math.round(hi)} cars
        </text>
      </svg>
    </figure>
  );
}
