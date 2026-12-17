import { formatRoleLabel } from "@/lib/member-roles";
import type { Profile } from "@/types/database";
import WorkshopBadges from "@/components/WorkshopBadges";
import { canAccess, parseMembershipTier } from "@/lib/membership-plans";
import {
  isPublicYesFlag,
  labelForAge,
  labelForGender,
  labelsForEthnicity,
} from "@/lib/demographics";
import {
  labelsForAccessibilityNeeds,
  labelsForDisabilityKinds,
} from "@/lib/disability-access";
import PublicProfilePhotos from "@/components/profile/PublicProfilePhotos";
import type { PublicPhoto } from "@/lib/profile-photos";
import { directoryPhone, directoryShown } from "@/lib/profile-visibility";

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
  photos?: PublicPhoto[];
  compact?: boolean;
  viewerTier?: string;
  viewerIsAdmin?: boolean;
  viewerId?: string | null;
}) {
  const listeeTier = profile.membership_tier;
  const rich = !listeeTier || listeeTier === "creator" || listeeTier === "industry";
  const featured = listeeTier === "industry";
  const showPoints =
    directoryShown(profile.show_points, true) && (Boolean(viewerId) || viewerIsAdmin);
  const showContacts =
    canAccess("talent_contacts", parseMembershipTier(viewerTier), viewerIsAdmin) ||
    viewerId === profile.id;
  const phone = directoryPhone(profile);
  const name = directoryShown(profile.show_name, true) ? profile.full_name?.trim() : "";
  const roleLabel = directoryShown(profile.show_role, true) ? formatRoleLabel(profile.role) : "";
  const publicPhotos = directoryShown(profile.show_photos, true) ? photos : [];
  const publicWorkshops = directoryShown(profile.show_workshops, true) ? workshopNames : [];
  const showPartner = directoryShown(profile.show_partner, true) && profile.is_partner;
  const showDonor = directoryShown(profile.show_donor, true) && profile.is_donor;
  const hours = directoryShown(profile.show_hours, true) ? Number(profile.total_verified_hours) : 0;
  const location =
    directoryShown(profile.show_location, false) && profile.location ? profile.location : "";
  const availability =
    rich && directoryShown(profile.show_availability, false) && profile.availability
      ? profile.availability
      : "";
  const bio = rich && directoryShown(profile.show_bio, true) && profile.bio ? profile.bio : "";
  const portfolio =
    rich && directoryShown(profile.show_portfolio, false) && profile.demo_reel_url
      ? profile.demo_reel_url
      : "";
  const social =
    rich && directoryShown(profile.show_social, false) && profile.social_url ? profile.social_url : "";
  const email =
    showContacts && directoryShown(profile.show_email, false) && profile.email ? profile.email : "";

  const ethnicity = labelsForEthnicity(profile.ethnicity_backgrounds, profile.ethnicity_other);
  const ageLabel = labelForAge(profile.age_band);
  const genderLabel = labelForGender(profile.gender_identity, profile.gender_other);
  const showNewcomer = isPublicYesFlag(profile.newcomer_status);
  const showOwner = isPublicYesFlag(profile.business_owner_status);
  const showDisability = isPublicYesFlag(profile.identifies_as_disabled);
  const disabilityKinds = labelsForDisabilityKinds(profile.disability_kinds, profile.disability_other);
  const accessNeeds = labelsForAccessibilityNeeds(profile.accessibility_needs, profile.accessibility_other);

  return (
    <>
      <PublicProfilePhotos photos={publicPhotos} compact={compact} name={name || "Member"} />
      {name ? <div className="text-lg font-semibold text-slate-800">{name}</div> : null}
      {roleLabel ? <p className="text-slate-600 text-sm">{roleLabel}</p> : null}
      <WorkshopBadges names={publicWorkshops} />
      <div className="flex flex-wrap gap-1.5 mt-2">
        {featured && (
          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-gold-500 text-white">
            Featured Company
          </span>
        )}
        {showPartner && (
          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            Partner
          </span>
        )}
        {showDonor && (
          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-gold-50 text-gold-800 border border-gold-200/80">
            Donor
          </span>
        )}
      </div>
      {showPoints && (
        <p className="text-gold-600 font-medium mt-2">{Number(profile.points) || 0} pts</p>
      )}
      {rich && hours > 0 && (
        <p className="text-slate-500 text-sm mt-1">{hours}h verified</p>
      )}
      {location ? <p className="text-slate-500 text-sm mt-1">{location}</p> : null}
      {availability ? (
        <p className="text-slate-500 text-sm mt-1">Availability: {availability}</p>
      ) : null}
      {email ? <p className="text-slate-500 text-sm mt-1">{email}</p> : null}
      {showContacts && phone ? <p className="text-slate-500 text-sm mt-1">{phone}</p> : null}
      {bio ? (
        <p className={`text-slate-600 text-sm mt-2 ${compact ? "line-clamp-2" : ""}`}>{bio}</p>
      ) : null}
      {portfolio ? (
        <a
          href={portfolio}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-600 hover:text-gold-700 text-sm mt-2 inline-block"
        >
          View portfolio
        </a>
      ) : null}
      {social ? (
        <a
          href={social}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-600 hover:text-gold-700 text-sm mt-2 ml-3 inline-block"
        >
          Social Link
        </a>
      ) : null}
      {(ageLabel ||
        ethnicity.length > 0 ||
        genderLabel ||
        showNewcomer ||
        showOwner ||
        showDisability ||
        disabilityKinds.length > 0 ||
        accessNeeds.length > 0) && (
        <div className="mt-3 text-xs text-slate-500 space-y-1">
          {ageLabel && <p>Age: {ageLabel}</p>}
          {ethnicity.length > 0 && <p>Background: {ethnicity.join(", ")}</p>}
          {genderLabel && <p>Gender: {genderLabel}</p>}
          {showNewcomer && <p>Newcomer to Canada</p>}
          {showOwner && <p>Small Business Owner</p>}
          {showDisability && <p>Disability</p>}
          {disabilityKinds.length > 0 && <p>Kind of Disability: {disabilityKinds.join(", ")}</p>}
          {accessNeeds.length > 0 && <p>Accessibility Needs: {accessNeeds.join(", ")}</p>}
        </div>
      )}
    </>
  );
}
