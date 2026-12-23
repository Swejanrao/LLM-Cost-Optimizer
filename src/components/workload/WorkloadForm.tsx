"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Plus, Trash2, Save } from "lucide-react";

import type {
  Workload,
  TaskType,
  QualityRequirement
} from "@/types/workload";

import { providers } from "@/data/models";

const STORAGE_KEY = "llm-cost-optimizer-workloads";

const createWorkload = (id: string): Workload => ({
  id,
  provider: "openai",
  model: "openai-flagship",
  requestsPerMonth: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0,
  batchEligibleShare: 0
});

export default function WorkloadForm() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    createWorkload("workload-1")
  ]);

  const [loaded, setLoaded] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Load previously saved workloads when the page opens.
  /* eslint-disable react-hooks/set-state-in-effect -- load saved data after mount */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setWorkloads(parsed);
        }
      }
    } catch {
      setSaveMessage("Could not load saved workloads.");
    } finally {
      setLoaded(true);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Save every change to browser storage.
  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    queueMicrotask(() => setSaveMessage("Your workloads are saved in this browser."));
  }, [workloads, loaded]);

  const updateWorkload = (
    id: string,
    field: keyof Workload,
    value: string | number
  ) => {
    setWorkloads((previous) =>
      previous.map((workload) => {
        if (workload.id !== id) return workload;

        const updated = { ...workload, [field]: value };

        // Reset the model when the provider changes.
        if (field === "provider") {
          const provider = providers.find((p) => p.id === value);
          updated.model = provider?.models[0]?.id ?? "";
        }

        return updated;
      })
    );
  };

  const addWorkload = () => {
    const newId = crypto.randomUUID();

    setWorkloads((previous) => [
      ...previous,
      createWorkload(newId)
    ]);
  };

  const removeWorkload = (id: string) => {
    if (workloads.length === 1) {
      setSaveMessage("At least one workload is required.");
      return;
    }

    setWorkloads((previous) =>
      previous.filter((workload) => workload.id !== id)
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const invalid = workloads.some(
      (workload) =>
        !workload.model ||
        workload.requestsPerMonth <= 0 ||
        workload.inputTokens < 0 ||
        workload.outputTokens < 0
    );

    if (invalid) {
      setSaveMessage("Please check the required workload values.");
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    setSaveMessage("Workload details saved successfully!");
  };

  if (!loaded) {
    return <p className="p-6">Loading your workloads...</p>;
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          LLM Cost Optimizer
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Your LLM workloads
        </h1>

        <p className="mt-2 text-gray-600">
          Add the models your application currently uses. You can add
          multiple workloads.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {workloads.map((workload, index) => {
          const selectedProvider = providers.find(
            (provider) => provider.id === workload.provider
          );

          return (
            <section
              key={workload.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Workload {index + 1}
                </h2>

                <button
                  type="button"
                  onClick={() => removeWorkload(workload.id)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Provider
                  </label>

                  <select
                    value={workload.provider}
                    onChange={(e) =>
                      updateWorkload(workload.id, "provider", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  >
                    {providers.map((provider) => (
                      <option key={provider.id} value={provider.id}>
                        {provider.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Current model
                  </label>

                  <select
                    value={workload.model}
                    onChange={(e) =>
                      updateWorkload(workload.id, "model", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  >
                    {selectedProvider?.models.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Requests per month
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={workload.requestsPerMonth}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "requestsPerMonth",
                        Number(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Average input tokens per request
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={workload.inputTokens}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "inputTokens",
                        Number(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Average output tokens per request
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={workload.outputTokens}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "outputTokens",
                        Number(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Task type
                  </label>

                  <select
                    value={workload.taskType}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "taskType",
                        e.target.value as TaskType
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  >
                    <option value="chat">Chat</option>
                    <option value="classification">Classification / extraction</option>
                    <option value="summarization">Summarization</option>
                    <option value="code_generation">Code generation</option>
                    <option value="rag">RAG / Q&A</option>
                    <option value="agentic">Agentic / multi-step</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Quality requirement
                  </label>

                  <select
                    value={workload.qualityRequirement}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "qualityRequirement",
                        e.target.value as QualityRequirement
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  >
                    <option value="frontier">Must stay frontier</option>
                    <option value="good_enough">Good enough is fine</option>
                    <option value="cheapest">Cheapest that works</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Repeated input prefix share (%)
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={workload.repeatedPrefixShare}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "repeatedPrefixShare",
                        Number(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Example: shared system prompt or repeated context.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Requests that can wait up to 24 hours (%)
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={workload.batchEligibleShare}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "batchEligibleShare",
                        Number(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    These requests may qualify for batch pricing.
                  </p>
                </div>
              </div>
            </section>
          );
        })}

        <button
          type="button"
          onClick={addWorkload}
          className="flex items-center gap-2 rounded-lg border border-blue-600 px-5 py-3 font-medium text-blue-600 hover:bg-blue-50"
        >
          <Plus size={18} />
          Add another workload
        </button>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            <Save size={18} />
            Save workloads
          </button>

          <p aria-live="polite" className="text-sm text-green-700">
            {saveMessage}
          </p>
        </div>
      </form>
    </main>
  );
}
