
import { z } from "zod/v4";

export const IntakeResponseSchema = z.object({
  workloads: z.array(
    z.object({
      requestsPerMonth: z.number(),
      inputTokens: z.number(),
      outputTokens: z.number(),
      taskType: z.enum([
        "chat",
        "classification",
        "summarization",
        "code_generation",
        "rag",
        "agentic",
      ]),
      qualityRequirement: z.enum([
        "frontier",
        "good_enough",
        "cheapest",
      ]),
      repeatedPrefixShare: z.number(),
      batchEligibleShare: z.number(),
      inferredFields: z.array(z.string()),
      explanation: z.string(),
    })
  ),
});

export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;
