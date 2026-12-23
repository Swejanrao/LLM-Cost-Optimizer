
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { Workload } from "@/types/workload";
import { useRouter } from "next/navigation"; 

interface ReviewItem {
  inferredFields: string[];
  explanation: string;
}

interface IntakeApiResponse {
  workloads?: Workload[];
  review?: ReviewItem[];
  error?: string;
}

const STORAGE_KEY = "llm-cost-optimizer-workloads";

const taskOptions = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification / Extraction" },
  { value: "summarization", label: "Summarization" },
  { value: "code_generation", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / Multi-step" },
] as const;

const qualityOptions = [
  { value: "frontier", label: "Frontier quality" },
  { value: "good_enough", label: "Good enough" },
  { value: "cheapest", label: "Cheapest that works" },
] as const;

export default function AIIntakeForm() {
  const [description, setDescription] = useState("");
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generated, setGenerated] = useState(false);
  const router = useRouter();

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    setGenerated(false);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description }),
      });

      const data = (await response.json()) as IntakeApiResponse;

      if (!response.ok || !data.workloads || !data.review) {
        throw new Error(data.error || "Unable to generate workloads.");
      }

      setWorkloads(data.workloads);
      setReview(data.review);
      setGenerated(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof Workload>(
    index: number,
    field: K,
    value: Workload[K]
  ) {
    setWorkloads((previous) =>
      previous.map((workload, currentIndex) =>
        currentIndex === index
          ? { ...workload, [field]: value }
          : workload
      )
    );

    setReview((previous) =>
      previous.map((item, currentIndex) =>
        currentIndex === index
          ? {
              ...item,
              inferredFields: item.inferredFields.filter(
                (fieldName) => fieldName !== field
              ),
            }
          : item
      )
    );
  }

  function saveWorkloads() {
    if (workloads.length === 0) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(workloads)
    );

    router.push("/optimizer");
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-600">
          AI workload intake
        </p>

        <h1 className="text-3xl font-bold text-gray-900">
          Describe your LLM usage
        </h1>

        <p className="mt-3 text-gray-600">
          Explain how your application uses AI. We will convert
          your description into editable workload records.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <label
          htmlFor="workload-description"
          className="block font-semibold text-gray-800"
        >
          Describe your workloads
        </label>

        <textarea
          id="workload-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={6}
          maxLength={3000}
          minLength={10}
          required
          placeholder="Example: We handle 50,000 customer support requests each month. Each request uses about 1,000 input tokens and 500 output tokens. We need good quality. Some requests can wait up to 24 hours."
          className="w-full rounded-lg border border-gray-300 p-4 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Include monthly requests and token estimates if known.</span>
          <span>{description.length}/3000</span>
        </div>

        <button
          type="submit"
          disabled={loading || description.trim().length < 10}
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating workloads..." : "Generate workloads"}
        </button>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      {generated && (
        <section className="mt-10 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Review your workloads
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Check the generated values and correct anything that
              is inaccurate before continuing.
            </p>
          </div>

          {workloads.map((workload, index) => {
            const inferred = review[index]?.inferredFields ?? [];

            return (
              <div
                key={workload.id}
                className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Workload {index + 1}
                  </h3>

                  <p className="mt-1 text-sm text-gray-600">
                    {review[index]?.explanation}
                  </p>
                </div>

                {inferred.length > 0 && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    AI-estimated fields: {inferred.join(", ")}.
                    Please review these values.
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium text-gray-700">
                    Requests per month
                    <input
                      type="number"
                      min="1"
                      value={workload.requestsPerMonth}
                      onChange={(event) =>
                        updateField(
                          index,
                          "requestsPerMonth",
                          Number(event.target.value)
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                    />
                  </label>

                  <label className="text-sm font-medium text-gray-700">
                    Average input tokens
                    <input
                      type="number"
                      min="1"
                      value={workload.inputTokens}
                      onChange={(event) =>
                        updateField(
                          index,
                          "inputTokens",
                          Number(event.target.value)
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                    />
                  </label>

                  <label className="text-sm font-medium text-gray-700">
                    Average output tokens
                    <input
                      type="number"
                      min="1"
                      value={workload.outputTokens}
                      onChange={(event) =>
                        updateField(
                          index,
                          "outputTokens",
                          Number(event.target.value)
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                    />
                  </label>

                  <label className="text-sm font-medium text-gray-700">
                    Task type
                    <select
                      value={workload.taskType}
                      onChange={(event) =>
                        updateField(
                          index,
                          "taskType",
                          event.target.value as Workload["taskType"]
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                    >
                      {taskOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm font-medium text-gray-700">
                    Quality requirement
                    <select
                      value={workload.qualityRequirement}
                      onChange={(event) =>
                        updateField(
                          index,
                          "qualityRequirement",
                          event.target.value as Workload["qualityRequirement"]
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                    >
                      {qualityOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm font-medium text-gray-700">
                    Repeated prefix share (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={workload.repeatedPrefixShare}
                      onChange={(event) =>
                        updateField(
                          index,
                          "repeatedPrefixShare",
                          Number(event.target.value)
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                    />
                  </label>

                  <label className="text-sm font-medium text-gray-700">
                    Requests that can wait up to 24 hours (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={workload.batchEligibleShare}
                      onChange={(event) =>
                        updateField(
                          index,
                          "batchEligibleShare",
                          Number(event.target.value)
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                    />
                  </label>
                </div>

                <p className="text-xs text-gray-500">
                  The starting provider and model are defaults. You
                  can change them in the manual workload form.
                </p>
              </div>
            );
          })}

          <button
            type="button"
            onClick={saveWorkloads}
            className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
          >
            Confirm workloads and continue
          </button>
        </section>
      )}
    </main>
  );
}
