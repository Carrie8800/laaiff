"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

export default function JuryLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/jury/dashboard");
    });
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/jury/dashboard` : undefined,
      },
    });
    setStatus(error ? "error" : "sent");
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight mb-2">Jury Login</h1>
        <p className="text-sm text-neutral-500 mb-8">
          Enter the email address you were invited with. We&apos;ll send a one-time login link —
          no password needed.
        </p>

        {!isSupabaseConfigured && (
          <p className="text-sm text-amber-600 mb-4">
            The jury system isn&apos;t connected to a database yet — this is a preview of the login
            screen only.
          </p>
        )}

        {status === "sent" ? (
          <p className="text-sm text-green-600">
            Check your email for a login link. You can close this tab.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-2 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded-full bg-blue-600 text-white py-3 font-medium transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40"
            >
              {status === "sending" ? "Sending…" : "Send login link"}
            </button>
            {status === "error" && (
              <p className="text-sm text-red-600">
                Couldn&apos;t send the link. Double-check the email or try again.
              </p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
