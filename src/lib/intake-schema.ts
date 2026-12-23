import { z } from "zod/v4";
import { providers } from "@/data/models";

const count = z.number().int().positive().max(2_000_000_000);
const percent = z.number().min(0).max(100);

export const IntakeResponseSchema = z.object({
  workloads: z.array(
    z.object({
      currentModelId: z.string().nullable(),
      requestsPerMonth: count,
      inputTokens: count,
      outputTokens: count,
      taskType: z.enum(["chat", "classification", "summarization", "code_generation", "rag", "agentic"]),
      qualityRequirement: z.enum(["frontier", "good_enough", "cheapest"]),
      repeatedPrefixShare: percent,
      batchEligibleShare: percent,
      inferredFields: z.array(z.string()),
      explanation: z.string(),
    })
  ).min(1).max(5),
});

export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;

export const modelChoices = providers
  .flatMap((p) => p.models.map((m) => `${m.id} (${m.name})`))
  .join(", ");

export function pickModel(id: string | null) {
  const provider = providers.find((p) => p.models.some((m) => m.id === id));
  return provider && id
    ? { provider: provider.id, model: id }
    : { provider: providers[0].id, model: providers[0].models[0].id };
}
