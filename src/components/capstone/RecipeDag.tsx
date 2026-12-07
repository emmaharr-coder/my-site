import type { DagNode } from "@/lib/capstone-helpers";

/** Short names for the boxes. The list under the drawing uses each node's full plain sentence. */
const LINES: Record<string, [string, string]> = {
  "avg-shop-1-with": ["Shop 1's average,", "with Patrick"],
  "avg-shop-2-without": ["Shop 2's average,", "without Patrick"],
  "avg-shop-1-without": ["Shop 1's average,", "without Patrick"],
  "avg-shop-2-with": ["Shop 2's average,", "with Patrick"],
  "cars-shop-1-with": ["Shop 1's day,", "with Patrick"],
  "cars-shop-2-without": ["Shop 2's day,", "without Patrick"],
  "cars-shop-1-without": ["Shop 1's day,", "without Patrick"],
  "cars-shop-2-with": ["Shop 2's day,", "with Patrick"],
  "total-shop-1": ["Total if he works", "at Shop 1"],
  "total-shop-2": ["Total if he works", "at Shop 2"],
};

/** Top row matches the middle row, and each result sits under the two days that feed it. */
const ROW_IDS = [
  ["avg-shop-1-with", "avg-shop-2-without", "avg-shop-1-without", "avg-shop-2-with"],
  ["cars-shop-1-with", "cars-shop-2-without", "cars-shop-1-without", "cars-shop-2-with"],
  ["total-shop-1", "total-shop-2"],
];

const COLS = 4;
const BOX_W = 168;
const BOX_H = 48;
const GAP_X = 14;
const GAP_Y = 42;
const PAD = 8;
const W = PAD * 2 + COLS * BOX_W + (COLS - 1) * GAP_X;

type Box = { id: string; n: number; x: number; y: number; w: number; h: number; node: DagNode };

function colX(i: number) {
  return PAD + i * (BOX_W + GAP_X);
}

export function RecipeDag({
  nodes,
  edges,
  action,
}: {
  nodes: DagNode[];
  edges: [string, string][];
  action: string;
}) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const used = new Set<string>();
  const rows: DagNode[][] = ROW_IDS.map((ids) =>
    ids.flatMap((id) => {
      const node = byId.get(id);
      if (!node) return [];
      used.add(id);
      return [node];
    }),
  );
  const rest = nodes.filter((node) => !used.has(node.id));
  if (rest.length > 0) rows.push(rest);

  const boxes: Box[] = [];
  let n = 0;
  rows.forEach((row, ri) => {
    const y = PAD + ri * (BOX_H + GAP_Y);
    if (ri < 2) {
      row.forEach((node, i) => {
        n += 1;
        boxes.push({ id: node.id, n, x: colX(i), y, w: BOX_W, h: BOX_H, node });
      });
      return;
    }
    row.forEach((node, i) => {
      n += 1;
      const left = colX(i * 2);
      const right = colX(i * 2 + 1) + BOX_W;
      const w = right - left - 12;
      const x = left + (right - left - w) / 2;
      boxes.push({ id: node.id, n, x, y, w, h: BOX_H, node });
    });
  });
  const at = new Map(boxes.map((box) => [box.id, box]));
  const H = PAD + rows.length * BOX_H + (rows.length - 1) * GAP_Y + PAD;

  return (
    <section data-capstone="dag" data-nodes={nodes.length} className="mt-4">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="w-full rounded-lg border border-line bg-surface">
        <defs>
          <marker id="capstone-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink)" />
          </marker>
        </defs>
        {boxes.map((box) => {
          const [line1, line2] = LINES[box.id] ?? [box.node.plain ?? box.id, ""];
          const chosen = box.node.option === action;
          return (
            <g key={box.id}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                rx="6"
                fill="var(--paper)"
                stroke={chosen ? "var(--accent)" : "var(--line)"}
                strokeWidth={chosen ? 2 : 1}
              />
              <text x={box.x + box.w / 2} y={box.y + 20} textAnchor="middle" fill="var(--ink)" fontSize="12">
                <tspan x={box.x + box.w / 2}>{box.n}. {line1}</tspan>
                <tspan x={box.x + box.w / 2} dy="15">
                  {line2}
                </tspan>
              </text>
            </g>
          );
        })}
        {edges.map(([from, to]) => {
          const a = at.get(from);
          const b = at.get(to);
          if (!a || !b) return null;
          const x1 = a.x + a.w / 2;
          const y1 = a.y + a.h + 1;
          const x2 = Math.min(b.x + b.w - 14, Math.max(b.x + 14, x1));
          const y2 = b.y - 2;
          return (
            <line
              key={`${from}-${to}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--ink)"
              strokeWidth="1.25"
              markerEnd="url(#capstone-arrow)"
            />
          );
        })}
      </svg>
      <ol className="mt-4 max-w-prose list-decimal space-y-2 pl-5 text-sm">
        {boxes.map((box) => (
          <li key={box.id}>{box.node.plain}</li>
        ))}
      </ol>
    </section>
  );
}
