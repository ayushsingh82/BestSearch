"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabaseConfigured =
      !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseConfigured) {
      router.push("/dashboard");
      router.refresh();
      return;
    }

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${location.origin}/auth/callback?next=/dashboard` },
        });
        if (error) throw error;
        setMessage({ type: "success", text: "Check your email to confirm your account." });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err && "message" in err
            ? String((err as { message: unknown }).message)
            : "Something went wrong.";
      setMessage({ type: "error", text: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 pt-[60px]">
      <div className="w-full max-w-[400px] flex flex-col gap-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="w-[10px] h-[10px] bg-[var(--accent)]" />
            <span className="font-grotesk text-[18px] font-bold text-[var(--foreground)] tracking-[2.5px]">
              BestSearch
            </span>
          </Link>
          <h1 className="font-grotesk text-[24px] font-bold text-[var(--foreground)] tracking-tight">
            {isSignUp ? "Create account" : "Log in"}
          </h1>
          <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-2">
            {isSignUp ? "Sign up to start scanning." : "Enter your credentials to continue."}
          </p>
        </div>

        {(errorParam === "auth" || message) && (
          <div
            className={`font-ibm-mono text-[12px] px-4 py-3 border ${
              message?.type === "error" || errorParam
                ? "border-red-500/50 text-red-400 bg-red-950/20"
                : "border-green-500/50 text-green-400 bg-green-950/20"
            }`}
          >
            {message ? message.text : "Authentication error. Please try again."}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">
              EMAIL
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-[48px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[14px] text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="you@company.com"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">
              PASSWORD
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="h-[48px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[14px] text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="••••••••"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="h-[48px] bg-[var(--accent)] font-grotesk text-[13px] font-bold text-[var(--background)] tracking-[1.5px] hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading ? "..." : isSignUp ? "Sign up" : "Log in"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => { setIsSignUp((v) => !v); setMessage(null); }}
          className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] hover:text-[var(--foreground)]"
        >
          {isSignUp ? "Already have an account? Log in" : "No account? Sign up"}
        </button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center pt-[60px]">
        <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">Loading…</span>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
