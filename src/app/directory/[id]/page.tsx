"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { uniqueWorkshopNames } from "@/lib/workshop-attendance";
import { isSetupGap } from "@/lib/supabase/missing";
import { loadPublicProfile } from "@/lib/public-profiles";
import PublicProfileDetails from "@/components/profile/PublicProfileDetails";
import { useAuth } from "@/components/AuthProvider";
import { latestPublicPhotos, type PublicPhoto } from "@/lib/profile-photos";

export default function PublicMemberPage() {
  const { user, isAdmin, membershipTier } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [workshopNames, setWorkshopNames] = useState<string[]>([]);
  const [photos, setPhotos] = useState<PublicPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    if (!isSupabaseConfigured()) {
      setError("Could not load this profile.");
      setLoading(false);
      return;
    }
    const supabase = createClient();
    (async () => {
      const result = await loadPublicProfile(supabase, id);
      if (result.error) setError(result.error);
      else setProfile(result.data);
      if (result.data) {
        const { data: att, error: attErr } = await supabase
          .from("workshop_attendance")
          .select("workshop_name")
          .eq("profile_id", id)
          .eq("status", "approved");
        if (!attErr && att) setWorkshopNames(uniqueWorkshopNames(att));
        else if (attErr && !isSetupGap(attErr)) {
          console.warn("[directory] workshop attendance", attErr.message);
        }
        const { data: photoRows, error: photoErr } = await supabase
          .from("profile_images")
          .select("id, kind, storage_path, created_at")
          .eq("profile_id", id)
          .eq("status", "approved")
          .order("created_at", { ascending: false });
        if (!photoErr && photoRows) {
          setPhotos(latestPublicPhotos(photoRows as PublicPhoto[]));
        } else if (photoErr && !isSetupGap(photoErr)) {
          console.warn("[directory] profile photos", photoErr.message);
        }
      }
      setLoading(false);
    })();

    async function refreshPhotos() {
      if (!id) return;
      const client = createClient();
      const { data: photoRows, error: photoErr } = await client
        .from("profile_images")
        .select("id, kind, storage_path, created_at")
        .eq("profile_id", id)
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (!photoErr && photoRows) {
        setPhotos(latestPublicPhotos(photoRows as PublicPhoto[]));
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
  }, [id]);

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <p className="mb-6">
          <Link href="/directory" className="text-gold-700 font-medium hover:underline text-sm">
            Back to directory
          </Link>
        </p>
        {loading && <p className="text-slate-500">Loading profile...</p>}
        {!loading && error && <p className="text-red-600">{error}</p>}
        {!loading && !error && !profile && (
          <p className="text-slate-600">This profile is not listed in the directory.</p>
        )}
        {!loading && profile && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <PublicProfileDetails
              profile={profile}
              workshopNames={workshopNames}
              photos={photos}
              viewerTier={membershipTier}
              viewerIsAdmin={isAdmin}
              viewerId={user?.id || null}
            />
          </div>
        )}
      </div>
    </main>
  );
}
