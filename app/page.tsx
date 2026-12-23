import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-white px-5 py-8 text-gray-900">
      <nav className="mx-auto flex max-w-4xl justify-end gap-5 text-sm font-semibold">
        <Link href="/login">Log in</Link>
        <Link href="/register" className="text-blue-700">Register</Link>
      </nav>
      <div className="mx-auto max-w-3xl py-20 text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">Find out what your LLM bill should be</h1>
        <p className="mt-5 text-lg text-gray-600">
          See whether cheaper models, prompt caching or batch pricing could lower your costs.
          No login needed.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/intake" className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white">
            Calculate my savings
          </Link>
          <Link href="/dashboard" className="rounded-lg border border-gray-400 px-6 py-3 font-semibold">
            Open dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
