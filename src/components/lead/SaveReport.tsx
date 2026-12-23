"use client";

import { useState, type FormEvent } from "react";
import { calculateOptimization } from "@/lib/cost-engine";

const field = "mt-1 w-full rounded-lg border border-gray-400 p-3";

export default function SaveReport() {
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(url: string, body: object) {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? data.message);
    return data;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "") || undefined;
    setBusy(true);
    setMessage("Saving...");
    try {
      const workloads = JSON.parse(localStorage.getItem("llm-cost-optimizer-workloads") ?? "[]");
      const { totalMonthlySavings } = calculateOptimization(workloads);
      const { id } = await post("/api/reports", { workloads });
      setLink(`${window.location.origin}/r/${id}`);
      const result = await post("/api/leads", {
        reportId: id, email: text("email"), company: text("company"), role: text("role"),
        spendBand: text("spend"), wantsCall: form.has("call") && totalMonthlySavings > 1000,
      });
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-3 px-5 pb-10 text-gray-900">
      <h2 className="text-xl font-bold">Save and share this report</h2>
      <p className="text-sm text-gray-600">Also use this to hear when prices drop for your stack. Email and company never appear on the public page.</p>
      <label className="block text-sm">Email<input name="email" type="email" required className={field} /></label>
      <label className="block text-sm">Company (optional)<input name="company" maxLength={100} className={field} /></label>
      <label className="block text-sm">Role (optional)<input name="role" maxLength={100} className={field} /></label>
      <label className="block text-sm">Monthly LLM spend (optional)
        <select name="spend" className={field}>
          <option value="">Prefer not to say</option><option>Under $500</option><option>$500 to $5,000</option><option>Over $5,000</option>
        </select>
      </label>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="call" />If my savings exceed $1,000 a month, I would like a call with Meterline.</label>
      <button disabled={busy} className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white disabled:opacity-50">Save report</button>
      <p aria-live="polite" className="text-sm">{message}</p>
      {link && <a href={link} className="break-all text-blue-700 underline">{link}</a>}
    </form>
  );
}
