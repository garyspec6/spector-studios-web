import { formatRoleLabel } from "@/lib/member-roles";
import type { Profile } from "@/types/database";
import WorkshopBadges from "@/components/WorkshopBadges";
import { canAccess, parseMembershipTier } from "@/lib/membership-plans";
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
import PublicProfilePhotos from "@/components/profile/PublicProfilePhotos";
import type { ProfileImageRow } from "@/lib/profile-photos";
import { directoryPhone } from "@/lib/profile-visibility";

export default function PublicProfileDetails({
  profile,
  workshopNames = [],
  photos = [],
  compact = false,
  viewerTier = "free",
  viewerIsAdmin = false,
  viewerId = null,
}: {
  profile: Profile;
  workshopNames?: string[];
  photos?: Pick<ProfileImageRow, "kind" | "storage_path">[];
  compact?: boolean;
  viewerTier?: string;
  viewerIsAdmin?: boolean;
  viewerId?: string | null;
}) {
  const listeeTier = profile.membership_tier;
  const rich = !listeeTier || listeeTier === "creator" || listeeTier === "industry";
  const featured = listeeTier === "industry";
  const showPoints = Boolean(viewerId) || viewerIsAdmin;
  const showContacts =
    canAccess("talent_contacts", parseMembershipTier(viewerTier), viewerIsAdmin) || viewerId === profile.id;
  const phone = directoryPhone(profile);

  const ethnicity = labelsForEthnicity(profile.ethnicity_backgrounds, profile.ethnicity_other);
  const ageLabel = labelForAge(profile.age_band);
  const genderLabel = labelForGender(profile.gender_identity, profile.gender_other);
  const newcomerLabel = labelForYesNoPrefer(profile.newcomer_status);
  const ownerLabel = labelForYesNoPrefer(profile.business_owner_status);
  const disabledLabel = labelForDisabledIdentity(profile.identifies_as_disabled);
  const disabilityKinds = labelsForDisabilityKinds(profile.disability_kinds, profile.disability_other);
  const accessNeeds = labelsForAccessibilityNeeds(profile.accessibility_needs, profile.accessibility_other);

  return (
    <>
      <PublicProfilePhotos photos={photos} compact={compact} name={profile.full_name} />
      <div className="text-lg font-semibold text-slate-800">{profile.full_name || "Unnamed"}</div>
      <p className="text-slate-600 text-sm">{formatRoleLabel(profile.role)}</p>
      <WorkshopBadges names={workshopNames} />
      <div className="flex flex-wrap gap-1.5 mt-2">
        {featured && (
          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-gold-500 text-white">
            Featured company
          </span>
        )}
        {profile.is_partner && (
          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            Partner
          </span>
        )}
        {profile.is_donor && (
          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-gold-50 text-gold-800 border border-gold-200/80">
            Donor
          </span>
        )}
      </div>
      {showPoints && (
        <p className="text-gold-600 font-medium mt-2">{Number(profile.points) || 0} pts</p>
      )}
      {rich && (
        <p className="text-slate-500 text-sm mt-1">{profile.total_verified_hours}h verified</p>
      )}
      {profile.location && <p className="text-slate-500 text-sm mt-1">{profile.location}</p>}
      {rich && profile.availability && (
        <p className="text-slate-500 text-sm mt-1">Availability: {profile.availability}</p>
      )}
      {showContacts && profile.email && <p className="text-slate-500 text-sm mt-1">{profile.email}</p>}
      {showContacts && phone && <p className="text-slate-500 text-sm mt-1">{phone}</p>}
      {rich && profile.bio && (
        <p className={`text-slate-600 text-sm mt-2 ${compact ? "line-clamp-2" : ""}`}>{profile.bio}</p>
      )}
      {rich && profile.demo_reel_url && (
        <a
          href={profile.demo_reel_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-600 hover:text-gold-700 text-sm mt-2 inline-block"
        >
          View portfolio
        </a>
      )}
      {rich && profile.social_url && (
        <a
          href={profile.social_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-600 hover:text-gold-700 text-sm mt-2 ml-3 inline-block"
        >
          Social link
        </a>
      )}
      {(ageLabel ||
        ethnicity.length > 0 ||
        genderLabel ||
        newcomerLabel ||
        ownerLabel ||
        disabledLabel ||
        disabilityKinds.length > 0 ||
        accessNeeds.length > 0) && (
        <div className="mt-3 text-xs text-slate-500 space-y-1">
          {ageLabel && <p>Age: {ageLabel}</p>}
          {ethnicity.length > 0 && <p>Background: {ethnicity.join(", ")}</p>}
          {genderLabel && <p>Gender: {genderLabel}</p>}
          {newcomerLabel && <p>Newcomer to Canada: {newcomerLabel}</p>}
          {ownerLabel && <p>Small business owner: {ownerLabel}</p>}
          {disabledLabel && <p>Disability: {disabledLabel}</p>}
          {disabilityKinds.length > 0 && <p>Kind of disability: {disabilityKinds.join(", ")}</p>}
          {accessNeeds.length > 0 && <p>Accessibility needs: {accessNeeds.join(", ")}</p>}
        </div>
      )}
    </>
  );
}
