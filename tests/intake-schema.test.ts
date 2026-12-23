import { describe, expect, it } from "vitest";
import { IntakeResponseSchema } from "@/lib/intake-schema";

const good = {
  currentModelId: null, requestsPerMonth: 40000, inputTokens: 3000, outputTokens: 300, taskType: "chat",
  qualityRequirement: "good_enough", repeatedPrefixShare: 70, batchEligibleShare: 0,
  inferredFields: ["inputTokens"], explanation: "Support bot",
};
const valid = (patch: object) => IntakeResponseSchema.safeParse({ workloads: [{ ...good, ...patch }] }).success;

describe("LLM output validation", () => {
  it("accepts a valid workload", () => expect(valid({})).toBe(true));
  it("rejects a share above 100", () => expect(valid({ repeatedPrefixShare: 170 })).toBe(false));
  it("rejects negative requests", () => expect(valid({ requestsPerMonth: -5 })).toBe(false));
});
