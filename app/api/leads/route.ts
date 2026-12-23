import { z } from "zod/v4";
import { db, getReport } from "@/lib/reports";

const Body = z.object({
  reportId: z.uuid(), email: z.email().max(200),
  company: z.string().max(100).optional(), role: z.string().max(100).optional(),
  spendBand: z.string().max(30).optional(), wantsCall: z.boolean().default(false),
});
const reply = (status: number, message: string) => Response.json({ message }, { status });

export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return reply(400, "Please enter a valid email.");
  const lead = body.data;
  try {
    const client = db();
    const { data: allowed } = await client.rpc("reserve_intake", {
      p_ip: `lead:${request.headers.get("x-real-ip") ?? "unknown"}`, p_cents: 0,
    });
    if (!allowed) return reply(429, "Too many attempts. Try again later.");
    if (!(await getReport(lead.reportId))) return reply(404, "Report not found.");
    const { error } = await client.from("leads").insert({
      report_id: lead.reportId, email: lead.email, company: lead.company,
      role: lead.role, spend_band: lead.spendBand, wants_call: lead.wantsCall,
    });
    if (error) throw error;

    const { RESEND_API_KEY, SITE_URL, RESEND_FROM } = process.env;
    let sent = false;
    if (RESEND_API_KEY && SITE_URL) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({
          from: RESEND_FROM || "onboarding@resend.dev", to: lead.email,
          subject: "Your LLM cost report", text: `Your report: ${SITE_URL}/r/${lead.reportId}`,
        }),
      }).catch(() => null);
      sent = Boolean(res?.ok);
    }
    return reply(200, sent ? "Saved. Check your email." : "Saved. We could not send an email, so keep the link below.");
  } catch (error) {
    console.error("Lead capture failed:", error);
    return reply(500, "We could not save your details.");
  }
}
