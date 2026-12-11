export type MembershipTier = "free" | "creator" | "industry";

export function parseMembershipTier(value: unknown): MembershipTier {
  if (value === "creator" || value === "industry") return value;
  return "free";
}

export function canLogHours(tier: MembershipTier | string | null | undefined, isAdmin: boolean): boolean {
  if (isAdmin) return true;
  return tier === "creator" || tier === "industry";
}

export function membershipLabel(tier: MembershipTier | string | null | undefined): string {
  if (tier === "creator") return "Creator Membership";
  if (tier === "industry") return "Industry / Company";
  return "Free";
}
