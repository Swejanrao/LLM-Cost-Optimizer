import Link from "next/link";

const cards = [
  { href: "/intake", title: "Intake", text: "Describe your workload in plain English." },
  { href: "/optimizer", title: "Optimizer", text: "Enter or edit your workload details." },
  { href: "/results", title: "Results", text: "See your costs and possible savings." },
];

export default function Dashboard() {
  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 text-gray-900">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm font-semibold text-blue-700">Home</Link>
        <h1 className="mt-8 text-3xl font-bold">Dashboard</h1>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {cards.map((card) => (
            <Link key={card.href} href={card.href}
              className="rounded-xl border border-gray-300 bg-white p-6 hover:border-blue-700">
              <h2 className="text-lg font-semibold text-blue-700">{card.title}</h2>
              <p className="mt-2 text-sm text-gray-700">{card.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
