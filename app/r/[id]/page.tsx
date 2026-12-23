import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getReport, money } from "@/lib/reports";

export const metadata: Metadata = {
  title: "LLM savings report",
  twitter: { card: "summary_large_image" },
};

async function Report({ params }: { params: Promise<{ id: string }> }) {
  const report = await getReport((await params).id);
  if (!report) notFound();
  return (
    <>
      <h1 className="text-3xl font-bold">Possible savings: {money(report.annual)} a year</h1>
      <p className="mt-3">{money(report.current)} a month now, {money(report.optimized)} optimized.</p>
      <ul className="mt-6 space-y-3">
        {report.lines.map((line, i) => (
          <li key={i} className="rounded-xl border border-gray-300 p-4">
            <p className="font-semibold">{line.from} → {line.to}</p>
            <p className="text-sm text-gray-600">
              {line.requests.toLocaleString("en-US")} requests a month, {line.inputTokens} input and {line.outputTokens} output tokens.
              Saves {money(line.saving)} a month.
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 text-gray-900">
      <Suspense fallback={<p>Loading report...</p>}>
        <Report params={params} />
      </Suspense>
      <Link href="/intake" className="mt-8 inline-block rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white">
        Calculate your savings
      </Link>
    </main>
  );
}
