import { describe, expect, it } from "vitest";
import { calculateOptimization, findModel, optimizeWorkload } from "@/lib/cost-engine";
import type { Workload } from "@/types/workload";

const base: Workload = {
  id: "1", provider: "openai", model: "openai-flagship", requestsPerMonth: 100_000,
  inputTokens: 2000, outputTokens: 300, taskType: "chat", qualityRequirement: "good_enough",
  repeatedPrefixShare: 0, batchEligibleShare: 0,
};
const run = (patch: Partial<Workload> = {}) => optimizeWorkload({ ...base, ...patch });

describe("cost engine", () => {
  it("computes current cost from list prices", () => {
    const m = findModel(base.model)!;
    expect(run().currentCost).toBeCloseTo((100_000 * (2000 * m.inputPrice + 300 * m.outputPrice)) / 1e6);
  });
  it("does not double-count levers", () => {
    const r = run({ repeatedPrefixShare: 80, batchEligibleShare: 50 });
    const total = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(r.monthlySavings);
  });
  it("never costs more than staying put", () => {
    expect(run({ qualityRequirement: "frontier" }).monthlySavings).toBeGreaterThanOrEqual(0);
  });
  it("does not route frontier work to smaller models", () => {
    expect(run({ qualityRequirement: "frontier" }).levers.routing).toBe(0);
  });
  it("allows a cheaper answer when quality can be lower", () => {
    expect(run({ qualityRequirement: "cheapest" }).optimizedCost).toBeLessThanOrEqual(run().optimizedCost);
  });
  it("adds up totals across workloads", () => {
    const total = calculateOptimization([base, { ...base, id: "2" }]);
    expect(total.totalCurrentCost).toBeCloseTo(run().currentCost * 2);
  });
});
