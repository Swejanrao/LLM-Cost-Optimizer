"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase-browser";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return setMessage("Sign-in is not set up yet.");

    const form = new FormData(event.currentTarget);
    const credentials = { email: String(form.get("email")), password: String(form.get("password")) };
    setBusy(true);
    const { data, error } = isLogin
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp(credentials);
    setBusy(false);

    if (error) return setMessage(error.message);
    if (data.session) return router.push("/dashboard");
    setMessage("Check your email to confirm your account, then log in.");
  }

  const field = "mt-1 w-full rounded-lg border border-gray-400 p-3";

  return (
    <main className="min-h-screen bg-white px-5 py-16 text-gray-900">
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">{isLogin ? "Log in" : "Create an account"}</h1>
        <label className="block text-sm font-medium">
          Email
          <input name="email" type="email" autoComplete="email" required className={field} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input name="password" type="password" minLength={8} required
            autoComplete={isLogin ? "current-password" : "new-password"} className={field} />
        </label>
        <button disabled={busy} className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white disabled:opacity-50">
          {busy ? "Please wait..." : isLogin ? "Log in" : "Register"}
        </button>
        <p aria-live="polite" className="text-sm text-gray-700">{message}</p>
        <p className="text-sm">
          <Link href={isLogin ? "/register" : "/login"} className="text-blue-700 underline">
            {isLogin ? "Need an account? Register" : "Have an account? Log in"}
          </Link>
          {" · "}
          <Link href="/dashboard" className="text-blue-700 underline">Continue without an account</Link>
        </p>
      </form>
    </main>
  );
}
