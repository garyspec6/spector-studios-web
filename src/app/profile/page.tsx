"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import type { Profile, MemberRole } from "@/types/database";
import { MEMBER_ROLE_OPTIONS, PRODUCTIONHUB_DIRECTORY_URL } from "@/lib/member-roles";
import WorkshopBadges from "@/components/WorkshopBadges";
import WorkshopNotifyForm from "@/components/workshops/WorkshopNotifyForm";
import { uniqueWorkshopNames } from "@/lib/workshop-attendance";
import { isSetupGap } from "@/lib/supabase/missing";
import { updateOmittingMissingColumns } from "@/lib/supabase/update-omitting-missing";
import {
  blockedLanguageMessage,
  isBlockedLanguageError,
  isModerationWarningText,
  rejectIfBlocked,
} from "@/lib/moderation";
import ModerationWarning from "@/components/community/ModerationWarning";
import VisibilityToggles, { ShowOnDirectoryToggle } from "@/components/profile/VisibilityToggles";
import DemographicsFields from "@/components/profile/DemographicsFields";
import DisabilityAccessFields from "@/components/profile/DisabilityAccessFields";
import ProfilePhotoFields from "@/components/profile/ProfilePhotoFields";
import MembershipStatus from "@/components/membership/MembershipStatus";
import {
  DEFAULT_VISIBILITY,
  VISIBILITY_SAVE_KEYS,
  visibilityFromUnknown,
  type ProfileVisibility,
} from "@/lib/profile-visibility";
import {
  DEFAULT_DEMOGRAPHICS,
  demographicsComplete,
  demographicsFromUnknown,
  demographicsPayload,
  validateDemographics,
  type DemographicsAnswers,
} from "@/lib/demographics";
import {
  DEFAULT_DISABILITY_ACCESS,
  disabilityAccessComplete,
  disabilityAccessFromUnknown,
  disabilityAccessPayload,
  validateDisabilityAccess,
  type DisabilityAccessAnswers,
} from "@/lib/disability-access";
import { optionalHttpUrlError } from "@/lib/optional-http-url";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<MemberRole>("other");
  const [bio, setBio] = useState("");
  const [demoReelUrl, setDemoReelUrl] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [isPartner, setIsPartner] = useState(false);
  const [isDonor, setIsDonor] = useState(false);
  const [socialUrl, setSocialUrl] = useState("");
  const [availability, setAvailability] = useState("");
  const [visibility, setVisibility] = useState<ProfileVisibility>({ ...DEFAULT_VISIBILITY });
  const [demographics, setDemographics] = useState<DemographicsAnswers>({ ...DEFAULT_DEMOGRAPHICS });
  const [disabilityAccess, setDisabilityAccess] = useState<DisabilityAccessAnswers>({
    ...DEFAULT_DISABILITY_ACCESS,
  });
  const [demoPrompt, setDemoPrompt] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [workshopNames, setWorkshopNames] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      const supabase = createClient();
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          if (data) {
            setProfile(data as Profile);
            setFullName(data.full_name || "");
            setRole((data.role as MemberRole) || "other");
            setBio(data.bio || "");
            setDemoReelUrl(data.demo_reel_url || "");
            setLocation(data.location || "");
            setPhone((data as Profile).phone || "");
            setIsPartner((data as Profile).is_partner ?? false);
            setIsDonor((data as Profile).is_donor ?? false);
            setSocialUrl((data as Profile).social_url || "");
            setAvailability((data as Profile).availability || "");
            setVisibility(visibilityFromUnknown(data as Record<string, unknown>));
            const demo = demographicsFromUnknown(data as Record<string, unknown>);
            const access = disabilityAccessFromUnknown(data as Record<string, unknown>);
            setDemographics(demo);
            setDisabilityAccess(access);
            setDemoPrompt(!demographicsComplete(demo) || !disabilityAccessComplete(access));
          }
        });
      supabase
        .from("workshop_attendance")
        .select("workshop_name")
        .eq("profile_id", user.id)
        .eq("status", "approved")
        .then(({ data, error }) => {
          if (error && isSetupGap(error)) return;
          if (data) setWorkshopNames(uniqueWorkshopNames(data));
        });
    }
  }, [user?.id, loading]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setMessage(null);
    if (!fullName.trim()) {
      setMessage({ type: "error", text: "Enter your full name." });
      return;
    }
    if (!role) {
      setMessage({ type: "error", text: "Choose a cast or crew role for your directory profile." });
      return;
    }
    const portfolioError = optionalHttpUrlError(demoReelUrl, "portfolio");
    if (portfolioError) {
      setMessage({ type: "error", text: portfolioError });
      return;
    }
    const socialError = optionalHttpUrlError(socialUrl, "social");
    if (socialError) {
      setMessage({ type: "error", text: socialError });
      return;
    }
    const demoError = validateDemographics(demographics);
    if (demoError) {
      setMessage({ type: "error", text: demoError });
      return;
    }
    const accessError = validateDisabilityAccess(disabilityAccess);
    if (accessError) {
      setMessage({ type: "error", text: accessError });
      return;
    }
    const blocked = rejectIfBlocked(
      fullName,
      bio,
      availability,
      location,
      demographics.ethnicity_other,
      demographics.gender_other,
      disabilityAccess.disability_other,
      disabilityAccess.accessibility_other
    );
    if (blocked) {
      setMessage({ type: "error", text: blocked });
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const accessPayload = disabilityAccessPayload(disabilityAccess);
      const payload: Record<string, unknown> = {
        full_name: fullName.trim(),
        role,
        bio: bio || null,
        demo_reel_url: demoReelUrl.trim() || null,
        location: location || null,
        phone: phone || null,
        social_url: socialUrl.trim() || null,
        availability: availability.trim() || null,
        ...visibility,
        ...demographicsPayload(demographics),
        ...accessPayload,
        updated_at: new Date().toISOString(),
      };
      const { error, saved } = await updateOmittingMissingColumns(
        supabase,
        "profiles",
        user.id,
        payload
      );
      if (error) {
        if (isBlockedLanguageError(error)) throw new Error(blockedLanguageMessage());
        throw error;
      }
      setProfile((p) =>
        p
          ? {
              ...p,
              ...saved,
              phone: phone || null,
            }
          : null
      );
      setDemoPrompt(!demographicsComplete(demographics) || !disabilityAccessComplete(disabilityAccess));
      const visibilityDropped = VISIBILITY_SAVE_KEYS.some(
        (key) => key in payload && !(key in saved)
      );
      setMessage(
        visibilityDropped
          ? {
              type: "error",
              text: "Saved your details. Directory show options could not be stored. Try Save again shortly.",
            }
          : { type: "success", text: "Profile saved." }
      );
      router.refresh();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to save" });
    } finally {
      setSaving(false);
    }
  }

  if (loading || !user) return null;

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-6">My Profile</h1>
        {profile ? (
          <form onSubmit={handleSave} className="space-y-6">
            <MembershipStatus />
            {demoPrompt && (
              <div className="rounded-xl border border-gold-200 bg-gold-50 p-5">
                <p className="text-cloud-dusk font-semibold">One more step</p>
                <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                  Add impact reporting, disability, and accessibility needs. Prefer not to answer is a
                  full answer. Showing any of it on the public directory is a separate choice on each
                  field.
                </p>
              </div>
            )}
            <p className="text-sm text-slate-600">
              Name and role are required. Portfolio and social links are optional. Each field has a
              Show on directory option so you can hide it from the public listing while still saving
              it here.
            </p>
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                  placeholder="Your name"
                />
                <ShowOnDirectoryToggle
                  checked={visibility.show_name}
                  onChange={(show_name) => setVisibility({ ...visibility, show_name })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <p className="text-slate-600 py-2">{profile.email || "Not listed"}</p>
                <p className="text-xs text-slate-500">Email is managed by your account.</p>
                <ShowOnDirectoryToggle
                  checked={visibility.show_email}
                  onChange={(show_email) => setVisibility({ ...visibility, show_email })}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Off by default. Industry members can see it if you turn this on, after you are
                  approved for the directory.
                </p>
              </div>
              <div>
                <ProfilePhotoFields userId={user.id} />
                <ShowOnDirectoryToggle
                  checked={visibility.show_photos}
                  onChange={(show_photos) => setVisibility({ ...visibility, show_photos })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone (optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                  placeholder="e.g. +1 416-555-0100"
                  autoComplete="tel"
                />
                <ShowOnDirectoryToggle
                  checked={visibility.show_phone}
                  onChange={(show_phone) => setVisibility({ ...visibility, show_phone })}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Off by default. Industry members can see it if you turn this on, after you are
                  approved for the directory.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cast or Crew Role</label>
                <select
                  value={role}
                  required
                  onChange={(e) => setRole(e.target.value as MemberRole)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500 bg-white"
                >
                  {MEMBER_ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <ShowOnDirectoryToggle
                  checked={visibility.show_role}
                  onChange={(show_role) => setVisibility({ ...visibility, show_role })}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Role labels follow common production categories. See{" "}
                  <a
                    href={PRODUCTIONHUB_DIRECTORY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold-600 hover:text-gold-700"
                  >
                    ProductionHUB directory
                  </a>{" "}
                  for a full industry reference. Your directory tab matches this selection.
                </p>
              </div>
              {(isPartner || isDonor) && (
                <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-2">
                  <p className="text-sm font-medium text-slate-800">Engagement</p>
                  <p className="text-sm text-slate-600">
                    {isPartner ? "Partner organization" : null}
                    {isPartner && isDonor ? " · " : null}
                    {isDonor ? "Donor" : null}
                  </p>
                  <p className="text-xs text-slate-500">
                    Donor and Partner badges come from a signup code. They cannot be changed here.
                  </p>
                  {isPartner && (
                    <ShowOnDirectoryToggle
                      checked={visibility.show_partner}
                      onChange={(show_partner) => setVisibility({ ...visibility, show_partner })}
                    />
                  )}
                  {isDonor && (
                    <ShowOnDirectoryToggle
                      checked={visibility.show_donor}
                      onChange={(show_donor) => setVisibility({ ...visibility, show_donor })}
                    />
                  )}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                  placeholder="e.g. Toronto, ON"
                />
                <ShowOnDirectoryToggle
                  checked={visibility.show_location}
                  onChange={(show_location) => setVisibility({ ...visibility, show_location })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                  placeholder="A short bio about your experience..."
                />
                <ShowOnDirectoryToggle
                  checked={visibility.show_bio}
                  onChange={(show_bio) => setVisibility({ ...visibility, show_bio })}
                />
              </div>
              <div>
                <label htmlFor="portfolioUrl" className="block text-sm font-medium text-slate-700 mb-1">
                  Portfolio (optional)
                </label>
                <input
                  id="portfolioUrl"
                  type="url"
                  value={demoReelUrl}
                  onChange={(e) => setDemoReelUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                  placeholder="https://"
                />
                <ShowOnDirectoryToggle
                  checked={visibility.show_portfolio}
                  onChange={(show_portfolio) => setVisibility({ ...visibility, show_portfolio })}
                />
                <p className="text-xs text-slate-500 mt-1">Optional. Link to your portfolio.</p>
              </div>
              <div>
                <label htmlFor="socialUrl" className="block text-sm font-medium text-slate-700 mb-1">
                  Social Link (optional)
                </label>
                <input
                  id="socialUrl"
                  type="url"
                  value={socialUrl}
                  onChange={(e) => setSocialUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                  placeholder="https://"
                />
                <ShowOnDirectoryToggle
                  checked={visibility.show_social}
                  onChange={(show_social) => setVisibility({ ...visibility, show_social })}
                />
                <p className="text-xs text-slate-500 mt-1">Optional. IMDb, Instagram, LinkedIn, or similar.</p>
              </div>
              <div>
                <label htmlFor="availability" className="block text-sm font-medium text-slate-700 mb-1">
                  Availability
                </label>
                <input
                  id="availability"
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                  placeholder="e.g. Available for Toronto shoots"
                />
                <ShowOnDirectoryToggle
                  checked={visibility.show_availability}
                  onChange={(show_availability) => setVisibility({ ...visibility, show_availability })}
                />
              </div>
              <VisibilityToggles value={visibility} onChange={setVisibility} />
              <DemographicsFields value={demographics} onChange={setDemographics} required />
              <DisabilityAccessFields value={disabilityAccess} onChange={setDisabilityAccess} required />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-slate-600 text-sm">
                <strong>Points:</strong> {profile.points}
              </p>
              <ShowOnDirectoryToggle
                checked={visibility.show_points}
                onChange={(show_points) => setVisibility({ ...visibility, show_points })}
              />
              <p className="text-slate-600 text-sm mt-3">
                <strong>Verified hours:</strong> {profile.total_verified_hours}
              </p>
              <ShowOnDirectoryToggle
                checked={visibility.show_hours}
                onChange={(show_hours) => setVisibility({ ...visibility, show_hours })}
              />
              {workshopNames.length > 0 && (
                <div className="mt-3">
                  <p className="text-slate-600 text-sm">
                    <strong>In-person workshops:</strong>
                  </p>
                  <WorkshopBadges names={workshopNames} />
                </div>
              )}
              <ShowOnDirectoryToggle
                checked={visibility.show_workshops}
                onChange={(show_workshops) => setVisibility({ ...visibility, show_workshops })}
              />
              <p className="text-xs text-slate-500 mt-1">Show in-person workshop badges on directory.</p>
              <div className="mt-6">
                <WorkshopNotifyForm source="profile" defaultEmail={user?.email || ""} embedded />
              </div>
              <p className="text-slate-500 text-xs mt-2">
                Points come from Spector Studios modules, in-person workshop days, and verified call
                sheet hours (1 point per hour). External experience does not count. Hours and those
                points appear after an admin verifies a signed call sheet.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3">
                <Link href="/hours" className="text-gold-600 hover:text-gold-700 text-sm font-medium">
                  Call sheets & hours
                </Link>
                <Link href="/directory" className="text-gold-600 hover:text-gold-700 text-sm font-medium">
                  View member directory →
                </Link>
              </div>
            </div>

            {message &&
              (message.type === "error" && isModerationWarningText(message.text) ? (
                <ModerationWarning message={message.text} />
              ) : (
                <p className={message.type === "success" ? "text-gold-700" : "text-red-600"}>
                  {message.text}
                </p>
              ))}
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        ) : (
          <p className="text-slate-600">Loading profile...</p>
        )}
      </div>
    </main>
  );
}
