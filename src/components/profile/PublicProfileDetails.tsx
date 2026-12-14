import { formatRoleLabel } from "@/lib/member-roles";
import type { Profile } from "@/types/database";
import WorkshopBadges from "@/components/WorkshopBadges";

export default function PublicProfileDetails({
  profile,
  workshopNames = [],
  compact = false,
}: {
  profile: Profile;
  workshopNames?: string[];
  compact?: boolean;
}) {
  return (
    <>
      <div className="text-lg font-semibold text-slate-800">{profile.full_name || "Unnamed"}</div>
      <p className="text-slate-600 text-sm">{formatRoleLabel(profile.role)}</p>
      <WorkshopBadges names={workshopNames} />
      <div className="flex flex-wrap gap-1.5 mt-2">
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
      <p className="text-gold-600 font-medium mt-2">{profile.points} pts</p>
      <p className="text-slate-500 text-sm mt-1">{profile.total_verified_hours}h verified</p>
      {profile.location && <p className="text-slate-500 text-sm mt-1">{profile.location}</p>}
      {profile.availability && (
        <p className="text-slate-500 text-sm mt-1">Availability: {profile.availability}</p>
      )}
      {profile.email && <p className="text-slate-500 text-sm mt-1">{profile.email}</p>}
      {profile.phone && <p className="text-slate-500 text-sm mt-1">{profile.phone}</p>}
      {profile.bio && (
        <p className={`text-slate-600 text-sm mt-2 ${compact ? "line-clamp-2" : ""}`}>{profile.bio}</p>
      )}
      {profile.demo_reel_url && (
        <a
          href={profile.demo_reel_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-600 hover:text-gold-700 text-sm mt-2 inline-block"
        >
          View portfolio
        </a>
      )}
      {profile.social_url && (
        <a
          href={profile.social_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-600 hover:text-gold-700 text-sm mt-2 ml-3 inline-block"
        >
          Social link
        </a>
      )}
    </>
  );
}
