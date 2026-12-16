"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { membershipLabel } from "@/lib/membership";
import { MEMBERSHIP_PLANS, type PaidMembershipTier } from "@/lib/membership-plans";

export default function MembershipCheckout({
  ready,
  tier,
}: {
  ready: boolean;
  tier: PaidMembershipTier;
}) {
  const { user, loading, storedMembershipTier } = useAuth();
  const [busy, setBusy] = useState<"checkout" | "portal" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const plan = MEMBERSHIP_PLANS[tier];
  const current = storedMembershipTier === tier;

  async function startCheckout() {
    setError(null);
    if (!user) {
      window.location.href = "/login?next=/payment";
      return;
    }
    setBusy("checkout");
    try {
      const res = await fetch("/api/membership/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.status === 401) {
        window.location.href = "/login?next=/payment";
        return;
      }
      if (!res.ok || !data.url) throw new Error(data.error || "Checkout could not start.");
      window.location.href = data.url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Checkout could not start.");
      setBusy(null);
    }
  }

  async function openPortal() {
    setError(null);
    if (!user) {
      window.location.href = "/login?next=/payment";
      return;
    }
    setBusy("portal");
    try {
      const res = await fetch("/api/membership/portal", { method: "POST" });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.status === 401) {
        window.location.href = "/login?next=/payment";
        return;
      }
      if (!res.ok || !data.url) throw new Error(data.error || "Billing could not open.");
      window.location.href = data.url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Billing could not open.");
      setBusy(null);
    }
  }

  if (!ready) {
    return (
      <div className="mt-6">
        <p className="text-cloud-dusk font-semibold text-sm">Coming soon</p>
        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
          Card checkout is not connected yet. When Stripe is linked, you can pay for this plan here.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {current && (
        <p className="text-sm text-gold-800 font-medium">This is your current plan.</p>
      )}
      <button
        type="button"
        onClick={() => void startCheckout()}
        disabled={loading || !!busy}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold hover:from-gold-600 hover:to-gold-700 disabled:opacity-60"
      >
        {busy === "checkout"
          ? "Opening checkout..."
          : user
            ? `Subscribe (${plan.monthlyCad} CAD per month)`
            : "Log in to subscribe"}
      </button>
      {user && (
        <button
          type="button"
          onClick={() => void openPortal()}
          disabled={!!busy}
          className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-60"
        >
          {busy === "portal" ? "Opening billing..." : "Manage billing"}
        </button>
      )}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {user && storedMembershipTier !== "free" && storedMembershipTier !== tier && (
        <p className="text-xs text-slate-500">
          Your account is on {membershipLabel(storedMembershipTier)}. Subscribe below only if you are
          changing plans.
        </p>
      )}
      {!user && (
        <p className="text-xs text-slate-500">
          Need an account?{" "}
          <Link href="/signup" className="text-gold-800 font-medium hover:underline">
            Sign up
          </Link>
        </p>
      )}
    </div>
  );
}
