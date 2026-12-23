"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { calculateOptimization, type OptimizationResult } from "@/lib/cost-engine";

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const box = "rounded-xl border border-gray-300 bg-white p-5";

export default function ResultsDashboard() {
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [message, setMessage] = useState("Calculating your costs...");

  /* eslint-disable react-hooks/set-state-in-effect -- load saved data after mount */
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("llm-cost-optimizer-workloads") ?? "[]");
      if (!Array.isArray(saved) || saved.length === 0) return setMessage("No saved workloads yet.");
      setResult(calculateOptimization(saved));
    } catch {
      setMessage("We could not read your saved workloads. Please enter them again.");
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!result) {
    return (
      <main className="mx-auto max-w-4xl p-8">
        <p>{message}</p>
        <Link href="/optimizer" className="underline">Go to workloads</Link>
      </main>
    );
  }

  const levers = [
    ["Model downgrade", result.levers.downgrade],
    ["Routing", result.levers.routing],
    ["Prompt caching", result.levers.caching],
    ["Batch pricing", result.levers.batch],
  ] as const;
  const largest = Math.max(1, ...levers.map(([, value]) => value));
  const savings = result.totalMonthlySavings;

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-10 text-gray-900">
      <h1 className="text-3xl font-bold">Your results</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Current monthly spend", result.totalCurrentCost],
          ["Optimized monthly spend", result.totalOptimizedCost],
          ["Annual savings", result.annualSavings],
        ].map(([label, value]) => (
          <div key={label} className={box}>
            <p className="text-sm text-gray-600">{label}</p>
            <p className="mt-2 text-3xl font-bold">{money(Number(value))}</p>
          </div>
        ))}
      </div>

      {savings > 1000 && (
        <section className="rounded-xl bg-blue-800 p-6 text-white">
          <h2 className="text-xl font-bold">Capture more of it with Meterline</h2>
          <p className="mt-2">
            At an assumed flat 20% off list price, committed capacity could save a further {money(result.commitSaving)} a month.
          </p>
        </section>
      )}
      {savings < 50 && (
        <p className={box}>Your setup looks efficient for these inputs. We found less than $50 a month to save.</p>
      )}

      <section className={box}>
        <h2 className="text-lg font-semibold">Monthly savings by lever</h2>
        <ul className="mt-3 space-y-3">
          {levers.map(([label, value]) => (
            <li key={label}>
              <div className="flex justify-between text-sm"><span>{label}</span><span>{money(value)}</span></div>
              <div className="mt-1 h-3 rounded bg-gray-100">
                <div className="h-3 rounded bg-blue-700" style={{ width: `${Math.max(0, (value / largest) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-gray-600">Applied in order: model change, caching, batch. Each is counted once.</p>
      </section>

      {result.workloads.map((w, index) => (
        <section key={w.workloadId} className={box}>
          <h2 className="text-lg font-semibold">Workload {index + 1}</h2>
          <p className="mt-2">
            {w.currentModel} ({money(w.currentCost)}) → {w.optimizedModel} ({money(w.optimizedCost)}).
            Saves <strong>{money(w.monthlySavings)}</strong> a month.
          </p>
          <p className="mt-1 text-sm text-gray-600">{w.reason}</p>
          <h3 className="mt-4 text-sm font-semibold">Top model options</h3>
          <ol className="mt-1 list-decimal pl-5 text-sm">
            {w.topOptions.map((option) => (
              <li key={option.name}>
                {option.name}: {money(option.monthly)} a month, {option.tier}.{" "}
                {option.tier === "flagship" ? "Highest capability tier." : "Cheaper tier; test it on your own prompts."}
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="text-sm text-gray-600">Estimates based on list prices and stated assumptions. Actual bills may differ.</p>
      <Link href="/optimizer" className="inline-block underline">Edit workloads</Link>
    </main>
  );
}
