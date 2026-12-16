import { formatRoleLabel } from "@/lib/member-roles";
import { membershipLabel } from "@/lib/membership-plans";
import { accountStatusLabel, parseAccountStatus } from "@/lib/account-status";
import {
  labelForAge,
  labelForGender,
  labelForYesNoPrefer,
  labelsForEthnicity,
} from "@/lib/demographics";
import {
  labelForDisabledIdentity,
  labelsForAccessibilityNeeds,
  labelsForDisabilityKinds,
} from "@/lib/disability-access";

export type AdminMemberRecord = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  role: string;
  bio: string | null;
  demo_reel_url: string | null;
  social_url: string | null;
  availability: string | null;
  membership_tier: string | null;
  created_at: string;
  accepted_legal_at: string | null;
  is_approved: boolean;
  is_admin?: boolean;
  account_status?: string | null;
  account_status_reason?: string | null;
  age_band: string | null;
  ethnicity_backgrounds: string[] | null;
  ethnicity_other: string | null;
  gender_identity: string | null;
  gender_other: string | null;
  newcomer_status: string | null;
  business_owner_status: string | null;
  identifies_as_disabled?: string | null;
  disability_kinds?: string[] | null;
  disability_other?: string | null;
  accessibility_needs?: string[] | null;
  accessibility_other?: string | null;
};

export function formatWhen(value: string | null | undefined): string {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded";
  return date.toLocaleString();
}

export function adminMemberRows(member: AdminMemberRecord): { label: string; value: string }[] {
  const ethnicity = labelsForEthnicity(member.ethnicity_backgrounds, member.ethnicity_other);
  return [
    { label: "Name", value: member.full_name || "No name" },
    { label: "Email", value: member.email || "Not listed" },
    { label: "Phone", value: member.phone || "Not listed" },
    { label: "City", value: member.location || "Not listed" },
    { label: "Role", value: formatRoleLabel(member.role) },
    { label: "Bio", value: member.bio || "Not listed" },
    { label: "Portfolio", value: member.demo_reel_url || "Not listed" },
    { label: "Social link", value: member.social_url || "Not listed" },
    { label: "Availability", value: member.availability || "Not listed" },
    { label: "Tier", value: membershipLabel(member.membership_tier) },
    { label: "Signup date", value: formatWhen(member.created_at) },
    { label: "Consent timestamp", value: formatWhen(member.accepted_legal_at) },
    {
      label: "Account status",
      value: accountStatusLabel(parseAccountStatus(member.account_status, member.is_approved)),
    },
    {
      label: "Status note",
      value: member.account_status_reason || "None",
    },
    { label: "Age band", value: labelForAge(member.age_band) || "Not answered yet" },
    { label: "Ethnicity or background", value: ethnicity.length ? ethnicity.join(", ") : "Not answered yet" },
    { label: "Gender", value: labelForGender(member.gender_identity, member.gender_other) || "Not answered yet" },
    {
      label: "Newcomer to Canada",
      value: labelForYesNoPrefer(member.newcomer_status) || "Not answered yet",
    },
    {
      label: "Small business owner or freelancer owner",
      value: labelForYesNoPrefer(member.business_owner_status) || "Not answered yet",
    },
    {
      label: "Identifies as disabled",
      value: labelForDisabledIdentity(member.identifies_as_disabled) || "Not answered yet",
    },
    {
      label: "Kind of disability",
      value: (() => {
        const kinds = labelsForDisabilityKinds(member.disability_kinds, member.disability_other);
        return kinds.length ? kinds.join(", ") : "Not answered yet";
      })(),
    },
    {
      label: "Accessibility needs",
      value: (() => {
        const needs = labelsForAccessibilityNeeds(member.accessibility_needs, member.accessibility_other);
        return needs.length ? needs.join(", ") : "Not answered yet";
      })(),
    },
  ];
}
