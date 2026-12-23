"use client";

import { useEffect, useState } from "react";
import type { Workload } from "@/types/workload";
import {
  calculateOptimization,
  type OptimizationResult
} from "@/lib/cost-engine";

const STORAGE_KEY = "llm-cost-optimizer-workloads";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);

export default function ResultsDashboard() {
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  /* eslint-disable react-hooks/set-state-in-effect -- load saved data after mount */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        setError("No saved workloads found. Please enter and save your workloads first.");
        return;
      }

      const workloads: Workload[] = JSON.parse(saved);

      if (!Array.isArray(workloads) || workloads.length === 0) {
        setError("Your saved workload list is empty.");
        return;
      }

      const calculated = calculateOptimization(workloads);
      setResult(calculated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to calculate your optimization results."
      );
    } finally {
      setLoading(false);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl p-8">
        <p>Calculating your LLM costs...</p>
      </main>
    );
  }

  if (error || !result) {
    return (
      <main className="mx-auto max-w-6xl p-8">
        <h1 className="mb-3 text-2xl font-bold">Optimization Results</h1>
        <p className="rounded-lg bg-yellow-50 p-4 text-yellow-800">
          {error || "No results available."}
        </p>
        <a
          href="/optimizer"
          className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white"
        >
          Go to Workloads
        </a>
      </main>
    );
  }

  const maxCost = Math.max(result.totalCurrentCost, 0.01);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          LLM Cost Optimizer
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Your optimization results
        </h1>

        <p className="mt-2 text-gray-600">
          Review your estimated monthly spending and potential savings.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Current monthly cost"
          value={formatCurrency(result.totalCurrentCost)}
        />

        <SummaryCard
          title="Optimized monthly cost"
          value={formatCurrency(result.totalOptimizedCost)}
        />

        <SummaryCard
          title="Monthly savings"
          value={formatCurrency(result.totalMonthlySavings)}
        />

        <SummaryCard
          title="Estimated annual savings"
          value={formatCurrency(result.annualSavings)}
        />
      </div>

      {/* Savings percentage */}
      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Estimated cost reduction
        </h2>

        <p className="mt-3 text-3xl font-bold text-green-600">
          {result.savingsPercentage.toFixed(2)}%
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Estimated reduction compared with your current monthly cost.
        </p>
      </section>

      {/* Cost comparison */}
      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-6 text-lg font-semibold text-gray-900">
          Monthly cost comparison
        </h2>

        <div className="space-y-6">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Current cost</span>
              <strong>{formatCurrency(result.totalCurrentCost)}</strong>
            </div>

            <div className="h-5 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full w-full rounded-full bg-blue-600" />
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Optimized cost</span>
              <strong>{formatCurrency(result.totalOptimizedCost)}</strong>
            </div>

            <div className="h-5 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-green-500"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      (result.totalOptimizedCost / maxCost) * 100
                    )
                  )}%`
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Workload details */}
      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">
          Workload recommendations
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-gray-600">
                <th className="p-3">Workload</th>
                <th className="p-3">Current model</th>
                <th className="p-3">Recommended model</th>
                <th className="p-3">Current cost</th>
                <th className="p-3">Optimized cost</th>
                <th className="p-3">Savings</th>
              </tr>
            </thead>

            <tbody>
              {result.workloads.map((workload, index) => (
                <tr
                  key={workload.workloadId}
                  className="border-b last:border-0"
                >
                  <td className="p-3 font-medium">
                    Workload {index + 1}
                  </td>

                  <td className="p-3">{workload.currentModel}</td>

                  <td className="p-3 font-medium text-blue-700">
                    {workload.optimizedModel}
                  </td>

                  <td className="p-3">
                    {formatCurrency(workload.currentCost)}
                  </td>

                  <td className="p-3">
                    {formatCurrency(workload.optimizedCost)}
                  </td>

                  <td className="p-3 font-semibold text-green-600">
                    {formatCurrency(workload.monthlySavings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-4">
        <a
          href="/optimizer"
          className="rounded-lg border border-blue-600 px-5 py-3 font-medium text-blue-600 hover:bg-blue-50"
        >
          Edit workloads
        </a>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
        >
          Recalculate results
        </button>
      </div>

      <p className="mt-8 text-xs text-gray-500">
        These are estimates based on the model catalog and assumptions currently
        configured in the application. Actual provider billing may differ.
      </p>
    </main>
  );
}

function SummaryCard({
  title,
  value
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}