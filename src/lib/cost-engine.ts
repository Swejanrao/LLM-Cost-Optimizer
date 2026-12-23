import { providers } from "@/data/models";
import type { ModelOption } from "@/data/models";
import type { Workload } from "@/types/workload";

export interface WorkloadCostResult {
  workloadId: string;
  currentModel: string;
  optimizedModel: string;
  currentCost: number;
  optimizedCost: number;
  monthlySavings: number;
}

export interface OptimizationResult {
  workloads: WorkloadCostResult[];
  totalCurrentCost: number;
  totalOptimizedCost: number;
  totalMonthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
}

// Find a model using its internal ID.
export function findModel(modelId: string): ModelOption | undefined {
  for (const provider of providers) {
    const model = provider.models.find((item) => item.id === modelId);

    if (model) {
      return model;
    }
  }

  return undefined;
}

// Calculate the estimated monthly cost of one workload.
export function calculateWorkloadCost(
  workload: Workload,
  model: ModelOption
): number {
  const requests = workload.requestsPerMonth;

  const cacheShare = Math.min(
    100,
    Math.max(0, workload.repeatedPrefixShare)
  ) / 100;

  const batchShare = Math.min(
    100,
    Math.max(0, workload.batchEligibleShare)
  ) / 100;

  // Normal input tokens.
  const normalInputTokens =
    workload.inputTokens * (1 - cacheShare);

  // Repeated input tokens that may use caching.
  const cachedInputTokens =
    workload.inputTokens * cacheShare;

  const cachedPrice =
    model.cachedInputPrice ?? model.inputPrice;

  // Input cost per request.
  const inputCostPerRequest =
    normalInputTokens * model.inputPrice +
    cachedInputTokens * cachedPrice;

  // Output cost per request.
  const outputCostPerRequest =
    workload.outputTokens * model.outputPrice;

  const regularRequestShare = 1 - batchShare;

  // Apply batch discount only to eligible requests.
  const batchRequestFactor =
    batchShare * (1 - model.batchDiscountRate);

  const effectiveRequestFactor =
    regularRequestShare + batchRequestFactor;

  const totalCost =
    requests *
    (inputCostPerRequest + outputCostPerRequest) *
    effectiveRequestFactor /
    1_000_000;

  return totalCost;
}

// Determine which model tiers are allowed by the user's quality choice.
function getAllowedTiers(
  quality: Workload["qualityRequirement"]
): ModelOption["tier"][] {
  if (quality === "frontier") {
    return ["flagship"];
  }

  if (quality === "good_enough") {
    return ["flagship", "mid-tier"];
  }

  return ["flagship", "mid-tier", "smallest"];
}

// Find the least expensive eligible model.
function findCheapestModel(
  workload: Workload
): ModelOption {
  const allowedTiers = getAllowedTiers(
    workload.qualityRequirement
  );

  const candidates = providers.flatMap(
    (provider) => provider.models
  ).filter((model) => allowedTiers.includes(model.tier));

  if (candidates.length === 0) {
    throw new Error("No eligible models were found.");
  }

  let cheapestModel = candidates[0];
  let cheapestCost = calculateWorkloadCost(
    workload,
    cheapestModel
  );

  for (let index = 1; index < candidates.length; index++) {
    const candidate = candidates[index];

    const candidateCost = calculateWorkloadCost(
      workload,
      candidate
    );

    if (candidateCost < cheapestCost) {
      cheapestCost = candidateCost;
      cheapestModel = candidate;
    }
  }

  return cheapestModel;
}

// Optimize one workload.
export function optimizeWorkload(
  workload: Workload
): WorkloadCostResult {
  const currentModel = findModel(workload.model);

  if (!currentModel) {
    throw new Error(
      `Current model "${workload.model}" was not found.`
    );
  }

  const optimizedModel = findCheapestModel(workload);

  const currentCost = calculateWorkloadCost(
    workload,
    currentModel
  );

  const optimizedCost = calculateWorkloadCost(
    workload,
    optimizedModel
  );

  return {
    workloadId: workload.id,
    currentModel: currentModel.name,
    optimizedModel: optimizedModel.name,
    currentCost,
    optimizedCost,
    monthlySavings: currentCost - optimizedCost
  };
}

// Calculate totals for all workloads.
export function calculateOptimization(
  workloads: Workload[]
): OptimizationResult {
  const results = workloads.map(optimizeWorkload);

  const totalCurrentCost = results.reduce(
    (total, item) => total + item.currentCost,
    0
  );

  const totalOptimizedCost = results.reduce(
    (total, item) => total + item.optimizedCost,
    0
  );

  const totalMonthlySavings =
    totalCurrentCost - totalOptimizedCost;

  const savingsPercentage =
    totalCurrentCost > 0
      ? (totalMonthlySavings / totalCurrentCost) * 100
      : 0;

  return {
    workloads: results,
    totalCurrentCost,
    totalOptimizedCost,
    totalMonthlySavings,
    annualSavings: totalMonthlySavings * 12,
    savingsPercentage
  };
}