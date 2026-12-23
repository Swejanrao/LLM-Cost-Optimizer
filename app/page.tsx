import Link from "next/link";
const steps = [
  ["1. Describe", "Tell us about your LLM usage in plain English or fill in a form."],
  ["2. Review", "Check the values and correct anything we estimated."],
  ["3. Save", "See your estimated costs and where you could spend less."],
];
export default function Home() {
  return (
    <main className="min-h-screen bg-white px-5 py-16 text-gray-900">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
          LLM Cost Optimizer
        </p>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
          Find out what your LLM bill should be
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-600">
          See whether cheaper models, prompt caching or batch pricing could
          lower your costs. No login needed.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/intake" className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800">
            Calculate my savings
          </Link>
          <Link href="/optimizer" className="rounded-lg border border-gray-300 px-6 py-3 font-semibold hover:bg-gray-50">
            Enter details manually
          </Link>
        </div>
        <ul className="mt-16 grid gap-5 text-left sm:grid-cols-3">
          {steps.map(([title, text]) => (
            <li key={title} className="rounded-xl border border-gray-200 p-5">
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-gray-600">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
