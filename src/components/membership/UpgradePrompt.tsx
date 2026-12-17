"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import {
  FEATURE_MIN_TIER,
  FEATURE_UPGRADE_COPY,
  PUBLIC_MEMBERSHIP_PLANS,
  paymentPath,
  signupPath,
  type MembershipFeature,
} from "@/lib/membership-plans";

export default function UpgradePrompt({
  feature,
  compact = false,
}: {
  feature: MembershipFeature;
  compact?: boolean;
}) {
  const { user } = useAuth();
  const copy = FEATURE_UPGRADE_COPY[feature];
  const min = FEATURE_MIN_TIER[feature];
  const paymentHref = paymentPath(min === "free" ? null : min);

  if (!PUBLIC_MEMBERSHIP_PLANS) {
    return (
      <div className={compact ? "mt-4" : "surface-card p-6 sm:p-8"}>
        <p className="text-cloud-dusk font-semibold">Member access</p>
        <p className="text-slate-600 text-sm mt-2 leading-relaxed">
          {user
            ? "This area is included for approved members. If you cannot open it, wait for admin approval."
            : "Sign up for an account. Approved members have full access for now."}
        </p>
        {!user && (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold hover:from-gold-600 hover:to-gold-700"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex px-5 py-2.5 rounded-lg border border-gold-300 bg-white text-gold-800 text-sm font-semibold hover:bg-gold-50"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={compact ? "mt-4" : "surface-card p-6 sm:p-8"}>
      <p className="text-cloud-dusk font-semibold">{copy.title}</p>
      <p className="text-slate-600 text-sm mt-2 leading-relaxed">{copy.body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={paymentHref}
          className="inline-flex px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold hover:from-gold-600 hover:to-gold-700"
        >
          View Payment Tiers
        </Link>
        {user ? (
          <Link
            href={paymentHref}
            className="inline-flex px-5 py-2.5 rounded-lg border border-gold-300 bg-white text-gold-800 text-sm font-semibold hover:bg-gold-50"
          >
            Upgrade
          </Link>
        ) : (
          <Link
            href={signupPath(min === "free" ? "free" : min)}
            className="inline-flex px-5 py-2.5 rounded-lg border border-gold-300 bg-white text-gold-800 text-sm font-semibold hover:bg-gold-50"
          >
            Sign up
          </Link>
        )}
      </div>
    </div>
  );
}
