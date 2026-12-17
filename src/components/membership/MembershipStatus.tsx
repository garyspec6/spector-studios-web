"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import {
  PUBLIC_MEMBERSHIP_PLANS,
  TIER_DETAILS,
  isPaidMembershipTier,
  membershipLabel,
  paymentPath,
} from "@/lib/membership-plans";
import { openMembershipPortal, startMembershipCheckout } from "@/lib/membership-checkout";

export default function MembershipStatus() {
  const { membershipTier, storedMembershipTier, openHighestTier, loading } = useAuth();
  const [busy, setBusy] = useState<"upgrade" | "portal" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const details = TIER_DETAILS[storedMembershipTier];
  const canUpgrade = storedMembershipTier !== "industry";
  const nextTier = storedMembershipTier === "free" ? "creator" : "industry";
  const tempHighest = openHighestTier && membershipTier === "industry" && storedMembershipTier !== "industry";

  if (!PUBLIC_MEMBERSHIP_PLANS) {
    return (
      <div className="rounded-xl border border-gold-200 bg-gold-50/70 p-6 shadow-sm space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-gold-800">Member access</p>
        <p className="text-sm text-slate-600">
          Paid membership plans are paused. Approved members have full access for now. Plans will
          return later.
        </p>
      </div>
    );
  }

  async function handleUpgrade() {
    setError(null);
    if (!isPaidMembershipTier(nextTier)) {
      window.location.href = paymentPath(nextTier);
      return;
    }
    setBusy("upgrade");
    const result = await startMembershipCheckout(nextTier);
    if (result.ok) {
      window.location.href = result.url;
      return;
    }
    if (result.status === 401) {
      window.location.href = `/login?next=${encodeURIComponent(paymentPath(nextTier))}`;
      return;
    }
    window.location.href = paymentPath(nextTier);
  }

  async function handlePortal() {
    setError(null);
    setBusy("portal");
    const result = await openMembershipPortal();
    if (result.ok) {
      window.location.href = result.url;
      return;
    }
    if (result.status === 401) {
      window.location.href = `/login?next=${encodeURIComponent("/payment")}`;
      return;
    }
    setError(
      result.status === 503
        ? "Billing opens after Stripe is connected. You can still upgrade on the payment page, or an admin can set your plan."
        : result.error
    );
    setBusy(null);
  }

  return (
    <div className="rounded-xl border border-gold-200 bg-gold-50/70 p-6 shadow-sm space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-gold-800">Your Tier</p>
      <p className="text-xl font-bold text-cloud-dusk">{membershipLabel(storedMembershipTier)}</p>
      {tempHighest && (
        <p className="text-sm text-slate-600">
          Approved members currently have access to all Tier 3 resources until Stripe is connected.
          Your saved plan is unchanged.
        </p>
      )}
      {details.monthlyCad > 0 ? (
        <p className="text-sm text-slate-600">
          {details.monthlyCad} CAD per month
          {details.priceIsPlaceholder ? " (placeholder price)" : ""}
        </p>
      ) : (
        <p className="text-sm text-slate-600">No monthly fee. Upgrade any time for hours, training credit, and listings.</p>
      )}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex flex-wrap gap-3 pt-1">
        {canUpgrade && (
          <button
            type="button"
            onClick={() => void handleUpgrade()}
            disabled={loading || !!busy}
            className="inline-flex px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold hover:from-gold-600 hover:to-gold-700 disabled:opacity-60"
          >
            {busy === "upgrade" ? "Opening checkout..." : "Upgrade"}
          </button>
        )}
        <button
          type="button"
          onClick={() => void handlePortal()}
          disabled={loading || !!busy}
          className="inline-flex px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
        >
          {busy === "portal" ? "Opening billing..." : "Manage billing"}
        </button>
        <Link
          href="/payment"
          className="inline-flex px-5 py-2.5 rounded-lg text-gold-800 text-sm font-semibold hover:underline"
        >
          View Payment Tiers
        </Link>
      </div>
    </div>
  );
}
