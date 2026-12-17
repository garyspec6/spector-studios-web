/**
 * Single source for membership copy, prices, and access checks.
 * Keep in sync with /cursor/stores/self/docs/tier-access-matrix.md
 *
 * monthlyCad amounts are PLACEHOLDERS until live Stripe prices are confirmed.
 */

export type MembershipTier = "free" | "creator" | "industry";
export type PaidMembershipTier = "creator" | "industry";

export type MembershipFeature =
  | "browse_directory"
  | "watch_videos"
  | "blog"
  | "browse_equipment"
  | "resources"
  | "directory_listing_basic"
  | "training_complete"
  | "certificates"
  | "points_ranking"
  | "profile_listing_rich"
  | "hours"
  | "workshop_attendance"
  | "post_equipment"
  | "post_jobs"
  | "talent_contacts"
  | "post_vendor_listings"
  | "featured_company"
  | "browse_funding"
  | "save_funding";

export const TIER_ORDER: MembershipTier[] = ["free", "creator", "industry"];

export const FEATURE_MIN_TIER: Record<MembershipFeature, MembershipTier> = {
  browse_directory: "free",
  watch_videos: "free",
  blog: "free",
  browse_equipment: "free",
  resources: "free",
  directory_listing_basic: "free",
  training_complete: "creator",
  certificates: "creator",
  points_ranking: "creator",
  profile_listing_rich: "creator",
  hours: "creator",
  workshop_attendance: "creator",
  post_equipment: "creator",
  post_jobs: "industry",
  talent_contacts: "industry",
  post_vendor_listings: "industry",
  featured_company: "industry",
  browse_funding: "free",
  save_funding: "creator",
};

export const TIER_DETAILS: Record<
  MembershipTier,
  {
    id: MembershipTier;
    name: string;
    pageTitle: string;
    subtitle: string;
    monthlyCad: number;
    priceIsPlaceholder: boolean;
    featured: boolean;
    features: string[];
  }
> = {
  free: {
    id: "free",
    name: "Free",
    pageTitle: "Tier 1: Free",
    subtitle: "Get started",
    monthlyCad: 0,
    priceIsPlaceholder: false,
    featured: false,
    features: [
      "Browse directory",
      "Basic directory listing after admin approval",
      "Watch training videos",
      "Blog access",
      "Browse equipment rentals",
      "Resource page",
      "Browse the Funding Finder",
    ],
  },
  creator: {
    id: "creator",
    name: "Creator Membership",
    pageTitle: "Tier 2: Creator Membership",
    subtitle: "For working creators",
    monthlyCad: 25,
    priceIsPlaceholder: true,
    featured: true,
    features: [
      "Everything in Free",
      "Complete training modules and earn points",
      "Upload certificates",
      "Points ranking",
      "Richer profile listing",
      "Log call sheets and verified hours",
      "Claim workshop attendance",
      "Post equipment rentals",
      "Save funding listings and deadline countdowns",
    ],
  },
  industry: {
    id: "industry",
    name: "Industry / Company",
    pageTitle: "Tier 3: Industry / Company",
    subtitle: "For production companies",
    monthlyCad: 99,
    priceIsPlaceholder: true,
    featured: false,
    features: [
      "Everything in Creator Membership",
      "Post jobs",
      "Access talent contacts in the directory",
      "Post equipment vendor listings",
      "Featured Company Listing",
    ],
  },
};

export const MEMBERSHIP_PLANS = {
  creator: TIER_DETAILS.creator,
  industry: TIER_DETAILS.industry,
} as const;

export type PaidMembershipPlan = (typeof MEMBERSHIP_PLANS)[PaidMembershipTier];

export const FEATURE_UPGRADE_COPY: Record<MembershipFeature, { title: string; body: string }> = {
  browse_directory: {
    title: "Directory",
    body: "The member directory is open to browse on every plan.",
  },
  watch_videos: {
    title: "Training videos",
    body: "Training videos are open to watch on every plan.",
  },
  blog: {
    title: "Blog",
    body: "The blog is open on every plan.",
  },
  browse_equipment: {
    title: "Equipment rentals",
    body: "Approved equipment listings are open to browse on every plan.",
  },
  resources: {
    title: "Resources",
    body: "The resource page is open on every plan.",
  },
  directory_listing_basic: {
    title: "Directory listing",
    body: "Free accounts can appear in the directory after an admin approves them. Name, role, and city are shown.",
  },
  training_complete: {
    title: "Creator Membership",
    body: "Completing training modules and earning points is included with Creator Membership. Industry / Company includes it as well.",
  },
  certificates: {
    title: "Creator Membership",
    body: "Uploading certificates is included with Creator Membership. Industry / Company includes it as well.",
  },
  points_ranking: {
    title: "Creator Membership",
    body: "Points ranking on your public profile is included with Creator Membership.",
  },
  profile_listing_rich: {
    title: "Creator Membership",
    body: "A richer public profile (bio, portfolio, hours, and points) is included with Creator Membership.",
  },
  hours: {
    title: "Creator Membership",
    body: "Uploading call sheets and tracking hours is included with Creator Membership. Industry / Company includes it as well. If checkout still says Coming soon, an admin can set your plan.",
  },
  workshop_attendance: {
    title: "Creator Membership",
    body: "Claiming in person workshop days is included with Creator Membership. Anyone can still read the workshop pages.",
  },
  post_equipment: {
    title: "Creator Membership",
    body: "Posting equipment you own is included with Creator Membership. Anyone can browse approved listings.",
  },
  post_jobs: {
    title: "Industry / Company",
    body: "Posting jobs is included with Industry / Company. Anyone can read open jobs.",
  },
  talent_contacts: {
    title: "Industry / Company",
    body: "Email and phone on directory profiles (when a member chooses to show them) are included with Industry / Company.",
  },
  post_vendor_listings: {
    title: "Industry / Company",
    body: "Posting vendor and company listings is included with Industry / Company. Listings go live after an admin reviews them.",
  },
  featured_company: {
    title: "Industry / Company",
    body: "A featured company listing is included with Industry / Company.",
  },
  browse_funding: {
    title: "Funding Finder",
    body: "The Funding Finder is open to browse on every plan.",
  },
  save_funding: {
    title: "Creator Membership",
    body: "Saving funding listings and seeing deadline countdowns is included with Creator Membership. Industry / Company includes it as well. Email deadline alerts are not sent yet; your saved list is the alert.",
  },
};

export function isPaidMembershipTier(value: unknown): value is PaidMembershipTier {
  return value === "creator" || value === "industry";
}

export function parseMembershipTier(value: unknown): MembershipTier {
  if (value === "creator" || value === "industry" || value === "free") return value;
  return "free";
}

export function planByTier(tier: PaidMembershipTier) {
  return MEMBERSHIP_PLANS[tier];
}

export function paidTierFromUnknown(value: unknown): PaidMembershipTier | null {
  return isPaidMembershipTier(value) ? value : null;
}

export function membershipLabel(tier: MembershipTier | string | null | undefined): string {
  return TIER_DETAILS[parseMembershipTier(tier)].name;
}

export function tierRank(tier: MembershipTier | string | null | undefined): number {
  const parsed = parseMembershipTier(tier);
  const index = TIER_ORDER.indexOf(parsed);
  return index < 0 ? 0 : index;
}

export function meetsMinTier(
  tier: MembershipTier | string | null | undefined,
  min: MembershipTier,
  isAdmin = false
): boolean {
  if (isAdmin) return true;
  return tierRank(tier) >= tierRank(min);
}

export function canAccess(
  feature: MembershipFeature,
  tier: MembershipTier | string | null | undefined,
  isAdmin = false
): boolean {
  return meetsMinTier(tier, FEATURE_MIN_TIER[feature], isAdmin);
}

/**
 * Client fallback if open_highest_tier() SQL is not run yet.
 * After Stripe is connected, turn the flag off in /admin or SQL, then set this to false
 * only if that SQL was never run.
 */
export const OPEN_HIGHEST_TIER_FALLBACK = true;

/**
 * Public paid membership plans are paused. Approved members get top-tier member access
 * via open_highest_tier. Flip this to true when Stripe plans return.
 * Never grant is_admin for access. Only the site owner admin account should be admin.
 */
export const PUBLIC_MEMBERSHIP_PLANS = false;

/** Directory cards show Creator listing fields while paid plans are paused. */
export function directoryListingIsRich(
  membershipTier: MembershipTier | string | null | undefined
): boolean {
  const tier = parseMembershipTier(membershipTier);
  if (tier === "creator" || tier === "industry") return true;
  return !PUBLIC_MEMBERSHIP_PLANS || OPEN_HIGHEST_TIER_FALLBACK;
}

export function effectiveMembershipTier(options: {
  stored: MembershipTier | string | null | undefined;
  isAdmin?: boolean;
  approved?: boolean;
  openHighestTier?: boolean;
}): MembershipTier {
  if (options.isAdmin) return "industry";
  if (options.openHighestTier && options.approved) return "industry";
  return parseMembershipTier(options.stored);
}

export function canLogHours(
  tier: MembershipTier | string | null | undefined,
  isAdmin: boolean
): boolean {
  return canAccess("hours", tier, isAdmin);
}

export function paymentPath(tier?: MembershipTier | null): string {
  if (tier && tier !== "free") return `/payment?tier=${tier}`;
  return "/payment";
}

export function signupPath(tier?: MembershipTier | null): string {
  if (tier) return `/signup?tier=${tier}`;
  return "/signup";
}
