/**
 * Shared pieces for the capstone simulation (Challenge 5).
 * The decide route, the simulator, and the store all import from here.
 * Step 4 of the build guide uses draw(), seededRandom(), and summarize().
 */

export const RUNS = 10000;

export interface DrawSpec {
  type: "normal";
  /** A number, or the id of a "once" node this draw is centered on. */
  mean: number | string;
  sd: number;
}

export interface DagNode {
  id: string;
  plain?: string;
  repeat: "once" | "daily" | "weekly" | "result";
  draw?: DrawSpec;
  basedOn?: number;
  option?: string;
  compute?: string;
}

export interface CapstoneProbe {
  probeId: string;
  type?: string;
  domain?: string;
  yours?: boolean;
  scenario: {
    narrative?: string;
    params: { periodLength: number; [key: string]: unknown };
    decisionRule?: string;
  };
  history?: unknown[];
  candidates: { id: string; label: string }[];
  limit: { atLeast: number; maxChance: number; plain?: string };
  dag: { nodes: DagNode[]; edges?: [string, string][] };
}

/** Typical result, the 90% interval, and the chance of falling short. */
export interface Outcome {
  typical: number;
  low: number;
  high: number;
  chanceShort: number;
}

export interface CapstoneAnswer {
  action: string;
  outcomes: Record<string, Outcome>;
  chanceActionBeatsOther: number;
  reasoning: string;
}

/**
 * Same probe id, same sequence of draws. The seed is the probe id, and each
 * call advances it, so simulateAll's 10,000 runs are repeatable.
 */
export function seededRandom(seedText: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One normal draw. Pass `center` for a daily or weekly node. */
export function draw(probe: CapstoneProbe, rand: () => number, id: string, center?: number): number {
  const node = probe.dag.nodes.find((n) => n.id === id);
  if (!node?.draw) {
    throw new Error(`no draw for ${id}`);
  }
  const mean = center ?? Number(node.draw.mean);
  const sd = node.draw.sd;
  // Box-Muller: two uniform draws become one normal draw.
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return mean + sd * z;
}

/** The value p of the way along a sorted list: p = 0.5 is the median. */
function quantile(sorted: number[], p: number): number {
  return sorted[Math.floor(p * (sorted.length - 1))];
}

/** Turn one option's list of results into the numbers the route reports. */
export function summarize(values: number[], atLeast: number): Outcome {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    typical: quantile(sorted, 0.5),
    low: quantile(sorted, 0.05),
    high: quantile(sorted, 0.95),
    chanceShort: values.filter((v) => v < atLeast).length / values.length,
  };
}
