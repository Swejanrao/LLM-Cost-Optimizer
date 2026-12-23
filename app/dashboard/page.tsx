"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";

const cards = [
  { href: "/intake", title: "Intake", text: "Describe your workload in plain English." },
  { href: "/optimizer", title: "Optimizer", text: "Enter or edit your workload details." },
  { href: "/results", title: "Results", text: "See your costs and possible savings." },
];

export default function Dashboard() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    const listener = getSupabase()?.auth.onAuthStateChange((_event, session) =>
      setEmail(session?.user.email ?? ""));
    return () => listener?.data.subscription.unsubscribe();
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 text-gray-900">
      <div className="mx-auto max-w-4xl">
        <nav className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link href="/" className="font-semibold text-blue-700">Home</Link>
          {email ? (
            <span>
              {email}{" "}
              <button onClick={() => getSupabase()?.auth.signOut()} className="underline">Log out</button>
            </span>
          ) : (
            <Link href="/login" className="underline">Log in</Link>
          )}
        </nav>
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
