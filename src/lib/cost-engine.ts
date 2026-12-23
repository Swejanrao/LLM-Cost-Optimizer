import { providers } from "@/data/models";
import type { ModelOption } from "@/data/models";
import type { Workload } from "@/types/workload";

// Assumptions: state these in MODEL_TIERS.md and ARCHITECTURE.md.
export const COMMIT_DISCOUNT = 0.2;
const MAX_HIT_RATE = 0.9;
const WARM_REQUESTS = 30 * 24 * 12; // one request every 5 minutes
const EASY_SHARE: Record<Workload["taskType"], number> = {
  chat: 0.6, classification: 0.8, summarization: 0.6, code_generation: 0.3, rag: 0.5, agentic: 0.4,
};
// Judgment: these flagships are not treated as frontier quality. Back this with benchmarks.
const NOT_FRONTIER = new Set(["mistral-flagship", "deepseek-flagship", "groq-flagship"]);

const allModels = () => providers.flatMap((p) => p.models);
export const findModel = (id: string) => allModels().find((m) => m.id === id);

const rank = (m: ModelOption) =>
  m.tier === "smallest" ? 1 : m.tier === "mid-tier" || NOT_FRONTIER.has(m.id) ? 2 : 3;

function requiredRank(w: Workload) {
  if (w.qualityRequirement === "frontier") return 3;
  if (w.qualityRequirement === "good_enough") return 2;
  return w.taskType === "code_generation" || w.taskType === "agentic" ? 2 : 1;
}

type Leg = { model: ModelOption; share: number };
type Levers = { cache: boolean; batch: boolean };
const clamp = (percent: number) => Math.min(100, Math.max(0, percent)) / 100;

function legCost(w: Workload, { model: m, share }: Leg, on: Levers) {
  const requests = w.requestsPerMonth * share;
  const plain = w.inputTokens * m.inputPrice + w.outputTokens * m.outputPrice;
  let cached = plain;
  if (on.cache && m.cachedInputPrice !== undefined) {
    const hit = MAX_HIT_RATE * Math.min(1, requests / WARM_REQUESTS);
    const price = hit * m.cachedInputPrice + (1 - hit) * (m.cacheWritePrice ?? m.inputPrice);
    cached = Math.min(plain, plain - w.inputTokens * clamp(w.repeatedPrefixShare) * (m.inputPrice - price));
  }
  let perRequest = cached;
  if (on.batch) {
    // Conservative: a batched request gets the cache or batch discount, not both.
    const batched = Math.min(cached, plain * (1 - m.batchDiscountRate));
    perRequest += clamp(w.batchEligibleShare) * (batched - cached);
  }
  return (requests * perRequest) / 1_000_000;
}

const cost = (w: Workload, legs: Leg[], on: Levers) =>
  legs.reduce((sum, leg) => sum + legCost(w, leg, on), 0);
const ALL = { cache: true, batch: true };
const NONE = { cache: false, batch: false };

export function optimizeWorkload(w: Workload) {
  const current = findModel(w.model);
  if (!current) throw new Error(`Current model "${w.model}" was not found.`);
  const needed = requiredRank(w);

  const ranked = allModels()
    .filter((m) => rank(m) >= needed)
    .map((model) => ({ model, monthly: cost(w, [{ model, share: 1 }], ALL) }))
    .sort((a, b) => a.monthly - b.monthly);

  type Candidate = { kind: "keep" | "downgrade" | "routing"; legs: Leg[] };
  const candidates: Candidate[] = [
    { kind: "keep", legs: [{ model: current, share: 1 }] },
    ...ranked.map((r): Candidate => ({ kind: "downgrade", legs: [{ model: r.model, share: 1 }] })),
  ];
  if (w.qualityRequirement !== "frontier") {
    const easy = EASY_SHARE[w.taskType];
    for (const small of allModels())
      candidates.push({ kind: "routing", legs: [{ model: small, share: easy }, { model: current, share: 1 - easy }] });
  }
  const best = candidates.reduce((a, b) => (cost(w, b.legs, ALL) < cost(w, a.legs, ALL) - 1e-9 ? b : a));

  const currentCost = cost(w, [{ model: current, share: 1 }], NONE);
  const switched = cost(w, best.legs, NONE);
  const cachedOnly = cost(w, best.legs, { cache: true, batch: false });
  const optimizedCost = cost(w, best.legs, ALL);
  const target = best.legs[0].model.name;
  const percent = Math.round(best.legs[0].share * 100);

  return {
    workloadId: w.id,
    currentModel: current.name,
    optimizedModel: best.kind === "routing" ? `${target} (${percent}%) + ${current.name}` : target,
    reason:
      best.kind === "routing" ? `Send an assumed ${percent}% of easy requests to ${target}.`
      : best.kind === "downgrade" && target !== current.name ? `${target} meets your quality tier at a lower cost.`
      : "Keep your model; any savings come from caching or batching.",
    currentCost,
    optimizedCost,
    monthlySavings: currentCost - optimizedCost,
    // Each step starts where the last ended, so nothing is counted twice.
    levers: {
      downgrade: best.kind === "downgrade" ? currentCost - switched : 0,
      routing: best.kind === "routing" ? currentCost - switched : 0,
      caching: switched - cachedOnly,
      batch: cachedOnly - optimizedCost,
    },
    topOptions: ranked.slice(0, 3).map((r) => ({ name: r.model.name, tier: r.model.tier, monthly: r.monthly })),
  };
}

export type WorkloadCostResult = ReturnType<typeof optimizeWorkload>;

export function calculateOptimization(workloads: Workload[]) {
  const results = workloads.map(optimizeWorkload);
  const sum = (pick: (r: WorkloadCostResult) => number) => results.reduce((t, r) => t + pick(r), 0);
  const totalCurrentCost = sum((r) => r.currentCost);
  const totalOptimizedCost = sum((r) => r.optimizedCost);
  const totalMonthlySavings = totalCurrentCost - totalOptimizedCost;
  return {
    workloads: results,
    totalCurrentCost,
    totalOptimizedCost,
    totalMonthlySavings,
    annualSavings: totalMonthlySavings * 12,
    savingsPercentage: totalCurrentCost > 0 ? (totalMonthlySavings / totalCurrentCost) * 100 : 0,
    levers: {
      downgrade: sum((r) => r.levers.downgrade),
      routing: sum((r) => r.levers.routing),
      caching: sum((r) => r.levers.caching),
      batch: sum((r) => r.levers.batch),
    },
    commitSaving: totalOptimizedCost * COMMIT_DISCOUNT,
  };
}

export type OptimizationResult = ReturnType<typeof calculateOptimization>;
