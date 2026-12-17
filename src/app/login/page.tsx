"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { authFailureMessage } from "@/lib/supabase/auth-errors";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { parseAccountStatus } from "@/lib/account-status";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    if (!isSupabaseConfigured()) {
      setError(authFailureMessage(new Error("not configured"), "log in"));
      setLoading(false);
      return;
    }
    try {
      const supabase = createClient();
      const { data: signedIn, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const userId = signedIn.user?.id;
      let row: { is_admin?: boolean; is_approved?: boolean; account_status?: string | null } | null = null;
      if (userId) {
        const profile = await supabase
          .from("profiles")
          .select("is_admin, is_approved, account_status")
          .eq("id", userId)
          .maybeSingle();
        if (profile.error) {
          const fallback = await supabase
            .from("profiles")
            .select("is_admin, is_approved")
            .eq("id", userId)
            .maybeSingle();
          row = fallback.data;
        } else {
          row = profile.data;
        }
      }
      const status = parseAccountStatus(row?.account_status, !!row?.is_approved);
      if (status === "suspended" && !row?.is_admin) {
        await supabase.auth.signOut();
        setError("This account was removed. You cannot use this site as a member.");
        return;
      }
      if (status === "rejected" && !row?.is_admin) {
        router.push("/account-status");
        router.refresh();
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      const dest =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      router.push(dest);
      router.refresh();
    } catch (err: unknown) {
      setError(authFailureMessage(err, "log in"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <Link href="/" className="flex justify-center mb-4" aria-label="Spector Studios home">
          <Logo size={112} alt="" className="h-24 w-24 sm:h-28 sm:w-28" />
        </Link>
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 text-center">Log in</h1>
        <p className="text-slate-600 text-center mb-8">Sign in to your Spector Studios account</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
            />
          </div>
          {error && (
            <p className="text-red-600 text-sm">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold hover:from-gold-600 hover:to-gold-700 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-slate-600 text-sm">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-gold-600 hover:text-gold-700 font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
