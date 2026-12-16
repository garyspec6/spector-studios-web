"use client";

import { TIER_DETAILS, TIER_ORDER, type MembershipTier } from "@/lib/membership-plans";

export default function TierPicker({
  value,
  onChange,
}: {
  value: MembershipTier;
  onChange: (tier: MembershipTier) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="block text-sm font-medium text-slate-700 mb-1">Membership Tiers</legend>
      <p className="text-xs text-slate-500">
        Free is the default. Creator and Industry go to checkout after you create the account, or to
        Payment Tiers if card checkout is not connected yet.
      </p>
      {TIER_ORDER.map((key) => {
        const tier = TIER_DETAILS[key];
        const selected = value === key;
        return (
          <label
            key={key}
            className={`flex items-start gap-3 cursor-pointer rounded-xl border p-3 ${
              selected ? "border-gold-400 bg-gold-50/70" : "border-slate-200 bg-white"
            }`}
          >
            <input
              type="radio"
              name="membershipTier"
              value={key}
              checked={selected}
              required
              onChange={() => onChange(key)}
              className="mt-1 border-slate-300 text-gold-600 focus:ring-gold-500"
            />
            <span className="min-w-0">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-sm font-semibold text-cloud-dusk">{tier.pageTitle}</span>
                <span className="text-xs text-slate-500">
                  {tier.monthlyCad > 0 ? `${tier.monthlyCad} CAD per month` : "No monthly fee"}
                </span>
              </span>
              <span className="block text-xs text-slate-600 mt-1">{tier.subtitle}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
