export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "code_generation"
  | "rag"
  | "agentic";

export type QualityRequirement =
  | "frontier"
  | "good_enough"
  | "cheapest";

export interface Workload {
  id: string;
  provider: string;
  model: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
}