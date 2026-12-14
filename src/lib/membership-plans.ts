/**
 * Paid membership plans shown on /payment and charged in Stripe Checkout (CAD, monthly).
 *
 * The payment page did not list prices, so these monthly CAD amounts are PLACEHOLDERS.
 * Change monthlyCad to the real price and set priceIsPlaceholder to false before taking
 * live payments.
 */
export const MEMBERSHIP_PLANS = {
  creator: {
    id: "creator" as const,
    name: "Creator Membership",
    pageTitle: "Tier 2: Creator Membership",
    monthlyCad: 25,
    priceIsPlaceholder: true,
  },
  industry: {
    id: "industry" as const,
    name: "Industry / Company",
    pageTitle: "Tier 3: Industry / Company",
    monthlyCad: 99,
    priceIsPlaceholder: true,
  },
} as const;

export type PaidMembershipTier = keyof typeof MEMBERSHIP_PLANS;

export function isPaidMembershipTier(value: unknown): value is PaidMembershipTier {
  return value === "creator" || value === "industry";
}

export function planByTier(tier: PaidMembershipTier) {
  return MEMBERSHIP_PLANS[tier];
}

export function paidTierFromUnknown(value: unknown): PaidMembershipTier | null {
  return isPaidMembershipTier(value) ? value : null;
}
