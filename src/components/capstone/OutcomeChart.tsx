import type { CapstoneProbe } from "@/lib/capstone-helpers";

const BINS = 40;
const W = 680;
const PANEL_H = 128;
const GAP = 36;
const TOP = 28;
const BOTTOM = 32;
const PAD_X = 8;

/**
 * Two histograms, one per option, on one horizontal scale. The dashed line
 * is the reader's limit. Bar height is the number of runs in that bin, and
 * both rows use the same height scale.
 */
export function OutcomeChart({
  candidates,
  results,
  atLeast,
  unit,
  action,
}: {
  candidates: CapstoneProbe["candidates"];
  results: Record<string, number[]>;
  atLeast: number;
  unit: string;
  action: string;
}) {
  const series = candidates.map((c) => results[c.id] ?? []);
  const sorted = series.flat().sort((a, b) => a - b);
  const at = (p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))))] ?? atLeast;
  // A few extreme runs would squash both rows. The shared scale covers the
  // bulk of the results and always includes the limit.
  const dataLo = Math.min(at(0.005), atLeast);
  const dataHi = Math.max(at(0.995), atLeast);
  const span = dataHi - dataLo || 1;
  const lo = dataLo - span * 0.03;
  const hi = dataHi + span * 0.03;
  const width = hi - lo || 1;

  const counts = series.map((values) => {
    const bins = new Array<number>(BINS).fill(0);
    for (const v of values) {
      let i = Math.floor(((v - lo) / width) * BINS);
      if (i < 0) i = 0;
      if (i >= BINS) i = BINS - 1;
      bins[i] += 1;
    }
    return bins;
  });
  const yMax = Math.max(1, ...counts.flat());

  const plotW = W - PAD_X * 2;
  const xOf = (v: number) => PAD_X + ((v - lo) / width) * plotW;
  const limitX = xOf(atLeast);
  const H = TOP + candidates.length * PANEL_H + (candidates.length - 1) * GAP + BOTTOM;
  const limitLabel = `${Math.round(atLeast).toLocaleString("en-US")} ${unit}`.trim();
  const anchor = limitX > W - 150 ? "end" : limitX < 150 ? "start" : "middle";
  const labelX = anchor === "end" ? limitX - 6 : anchor === "start" ? limitX + 6 : limitX;

  return (
    <figure data-capstone="outcome-chart" className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full rounded-lg border border-line bg-surface"
        role="img"
        aria-label={candidates.map((c) => c.label).join(" and ")}
      >
        {candidates.map((c, row) => {
          const y0 = TOP + row * (PANEL_H + GAP);
          const chosen = c.id === action;
          return (
            <g key={c.id}>
              <text
                x={PAD_X}
                y={y0 - 8}
                fill={chosen ? "var(--accent)" : "var(--ink)"}
                fontSize="14"
                fontWeight={chosen ? 700 : 500}
              >
                {c.label}
              </text>
              <rect x={PAD_X} y={y0} width={plotW} height={PANEL_H} fill="var(--paper)" />
              {counts[row].map((count, i) => {
                const bh = (count / yMax) * (PANEL_H - 2);
                const x = PAD_X + (i / BINS) * plotW;
                const bw = Math.max(0, plotW / BINS - 1);
                return (
                  <rect
                    key={i}
                    x={x}
                    y={y0 + PANEL_H - bh}
                    width={bw}
                    height={bh}
                    fill={chosen ? "var(--accent)" : "var(--ink)"}
                    opacity={chosen ? 0.85 : 0.35}
                  />
                );
              })}
            </g>
          );
        })}
        <line
          x1={limitX}
          x2={limitX}
          y1={TOP}
          y2={H - BOTTOM}
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text x={labelX} y={16} textAnchor={anchor} fill="var(--ink)" fontSize="13" fontWeight={600}>
          {limitLabel}
        </text>
        <text x={PAD_X} y={H - 10} fill="var(--muted)" fontSize="12">
          {Math.round(lo).toLocaleString("en-US")}
        </text>
        <text x={W - PAD_X} y={H - 10} textAnchor="end" fill="var(--muted)" fontSize="12">
          {Math.round(hi).toLocaleString("en-US")}
        </text>
      </svg>
    </figure>
  );
}
