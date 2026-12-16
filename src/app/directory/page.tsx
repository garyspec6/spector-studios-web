"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Profile, MemberRole } from "@/types/database";
import { MEMBER_ROLE_OPTIONS, formatRoleLabel } from "@/lib/member-roles";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { uniqueWorkshopNames } from "@/lib/workshop-attendance";
import { isSetupGap } from "@/lib/supabase/missing";
import { loadPublicProfiles } from "@/lib/public-profiles";
import PublicProfileDetails from "@/components/profile/PublicProfileDetails";
import { useAuth } from "@/components/AuthProvider";
import { groupLatestPublicPhotos, type PublicPhoto } from "@/lib/profile-photos";

type RoleFilter = "all" | MemberRole;

export default function DirectoryPage() {
  const { user, isAdmin, membershipTier } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [workshopsByProfile, setWorkshopsByProfile] = useState<Record<string, string[]>>({});
  const [photosByProfile, setPhotosByProfile] = useState<Record<string, PublicPhoto[]>>({});

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setError(
        "Supabase not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or connect the Supabase Vercel integration / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)."
      );
      setLoading(false);
      return;
    }
    const supabase = createClient();
    (async () => {
      const result = await loadPublicProfiles(supabase);
      if (result.error) setError(result.error);
      else setProfiles(result.data);
      const { data: att, error: attErr } = await supabase
        .from("workshop_attendance")
        .select("profile_id, workshop_name")
        .eq("status", "approved");
      if (!attErr && att) {
        const grouped: Record<string, { workshop_name: string }[]> = {};
        for (const row of att as { profile_id: string; workshop_name: string }[]) {
          (grouped[row.profile_id] ||= []).push(row);
        }
        const mapped: Record<string, string[]> = {};
        for (const [id, rows] of Object.entries(grouped)) {
          mapped[id] = uniqueWorkshopNames(rows);
        }
        setWorkshopsByProfile(mapped);
      } else if (attErr && !isSetupGap(attErr)) {
        console.warn("[directory] workshop attendance", attErr.message);
      }
      const { data: photos, error: photoErr } = await supabase
        .from("profile_images")
        .select("id, profile_id, kind, storage_path, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (!photoErr && photos) {
        setPhotosByProfile(
          groupLatestPublicPhotos(
            photos as Array<PublicPhoto & { profile_id: string }>
          )
        );
      } else if (photoErr && !isSetupGap(photoErr)) {
        console.warn("[directory] profile photos", photoErr.message);
      }
      setLoading(false);
    })();

    async function refreshPhotos() {
      const client = createClient();
      const { data: photos, error: photoErr } = await client
        .from("profile_images")
        .select("id, profile_id, kind, storage_path, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (!photoErr && photos) {
        setPhotosByProfile(
          groupLatestPublicPhotos(
            photos as Array<PublicPhoto & { profile_id: string }>
          )
        );
      }
    }

    const onVisible = () => {
      void refreshPhotos();
    };
    window.addEventListener("focus", onVisible);
    window.addEventListener("pageshow", onVisible);
    const onVisibility = () => {
      if (document.visibilityState === "visible") onVisible();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", onVisible);
      window.removeEventListener("pageshow", onVisible);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const filtered = useMemo(() => {
    if (roleFilter === "all") return profiles;
    return profiles.filter((p) => p.role === roleFilter);
  }, [profiles, roleFilter]);

  const tabButton = (id: RoleFilter, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setRoleFilter(id)}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
        roleFilter === id
          ? "bg-gold-500 text-white shadow-sm"
          : "bg-white border border-slate-200 text-slate-600 hover:border-gold-300"
      }`}
    >
      {label}
    </button>
  );

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Member Directory</h1>
        <p className="text-slate-600 mb-4">
          Searchable crew directory, sorted by points. Filter by the same roles used at signup.
          {user
            ? " Each listing shows that member's points."
            : " Sign in to see each member's points."}
        </p>

        <div className="flex flex-wrap gap-2 mb-8 items-center">
          {tabButton("all", "All")}
          {MEMBER_ROLE_OPTIONS.map((r) => tabButton(r.value, r.label))}
        </div>

        {error && (
          <div className="rounded-lg border border-gold-200 bg-gold-50 p-4 text-gold-800">
            <p className="font-medium">Setup required</p>
            <p className="text-sm mt-1">{error}</p>
            <p className="text-sm mt-2">
              Run <code className="bg-gold-100 px-1 rounded">supabase/schema.sql</code> and{" "}
              <code className="bg-gold-100 px-1 rounded">supabase/profile-fields-migration.sql</code>{" "}
              if you need new roles (writer, HMU) and profile fields.
            </p>
          </div>
        )}

        {loading && !error && <p className="text-slate-500">Loading directory...</p>}

        {!loading && !error && filtered.length === 0 && (
          <p className="text-slate-600">
            {profiles.length === 0
              ? "No approved members yet. Complete training and get approved to appear here."
              : `No approved members in “${roleFilter === "all" ? "All" : formatRoleLabel(roleFilter)}” yet.`}
          </p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <PublicProfileDetails
                  profile={p}
                  workshopNames={workshopsByProfile[p.id] || []}
                  photos={photosByProfile[p.id] || []}
                  compact
                  viewerTier={membershipTier}
                  viewerIsAdmin={isAdmin}
                  viewerId={user?.id || null}
                />
                <Link
                  href={`/directory/${p.id}`}
                  className="text-gold-600 hover:text-gold-700 text-sm mt-3 inline-block font-medium"
                >
                  View profile
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
