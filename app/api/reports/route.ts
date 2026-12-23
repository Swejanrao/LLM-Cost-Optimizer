import { z } from "zod/v4";
import { calculateOptimization } from "@/lib/cost-engine";
import { db, type PublicReport } from "@/lib/reports";

const count = z.number().int().min(0).max(2_000_000_000);
const percent = z.number().min(0).max(100);
const Body = z.object({
  workloads: z.array(z.object({
    id: z.string().max(60), provider: z.string().max(40), model: z.string().max(60),
    requestsPerMonth: count, inputTokens: count, outputTokens: count,
    taskType: z.enum(["chat", "classification", "summarization", "code_generation", "rag", "agentic"]),
    qualityRequirement: z.enum(["frontier", "good_enough", "cheapest"]),
    repeatedPrefixShare: percent, batchEligibleShare: percent,
  })).min(1).max(10),
});
const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "Please check your workload values.");
  try {
    const client = db();
    // Reuses the intake limiter at zero cost: 5 shares per hour per IP.
    const { data: allowed } = await client.rpc("reserve_intake", {
      p_ip: `share:${request.headers.get("x-real-ip") ?? "unknown"}`, p_cents: 0,
    });
    if (!allowed) return fail(429, "Too many links created. Try again later.");

    // Recalculated here so visitors cannot publish made-up savings.
    const result = calculateOptimization(body.data.workloads);
    const report: PublicReport = {
      current: result.totalCurrentCost,
      optimized: result.totalOptimizedCost,
      annual: result.annualSavings,
      lines: result.workloads.map((w, i) => ({
        from: w.currentModel, to: w.optimizedModel, saving: w.monthlySavings,
        requests: body.data.workloads[i].requestsPerMonth,
        inputTokens: body.data.workloads[i].inputTokens,
        outputTokens: body.data.workloads[i].outputTokens,
      })),
    };
    const { data, error } = await client.from("reports")
      .insert({ data: report, annual_savings: report.annual }).select("id").single();
    if (error) throw error;
    return Response.json({ id: data.id });
  } catch (error) {
    console.error("Share failed:", error);
    return fail(500, "We could not create the link.");
  }
}
