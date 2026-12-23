import { createClient } from "@supabase/supabase-js";

export const db = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/** Everything here is public: never add email or company. */
export interface PublicReport {
  current: number;
  optimized: number;
  annual: number;
  lines: { from: string; to: string; requests: number; inputTokens: number; outputTokens: number; saving: number }[];
}

export async function getReport(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db().from("reports").select("data").eq("id", id).maybeSingle();
  return (data?.data as PublicReport | undefined) ?? null;
}
