import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";
import { isMissingColumn, isSetupGap } from "@/lib/supabase/missing";
import { applyDirectoryVisibility, listedInDirectory, stripHiddenPhone } from "@/lib/profile-visibility";
import { memberTextIsBlocked } from "@/lib/moderation";

function scrubBlockedProfile(profile: Profile): Profile {
  return {
    ...profile,
    full_name: memberTextIsBlocked(profile.full_name) ? null : profile.full_name,
    bio: memberTextIsBlocked(profile.bio) ? null : profile.bio,
    availability: memberTextIsBlocked(profile.availability) ? null : profile.availability,
  };
}

function publicRow(row: Profile): Profile {
  return scrubBlockedProfile(
    stripHiddenPhone(
      applyDirectoryVisibility(row as unknown as Record<string, unknown>) as unknown as Profile
    )
  );
}

export async function loadPublicProfiles(supabase: SupabaseClient): Promise<{
  data: Profile[];
  error: string | null;
}> {
  const rpc = await supabase.rpc("get_public_profiles");
  if (!rpc.error) {
    return {
      data: ((rpc.data || []) as Profile[])
        .filter((row) => listedInDirectory(row))
        .map((row) => publicRow(row)),
      error: null,
    };
  }
  if (!isSetupGap(rpc.error)) {
    return { data: [], error: rpc.error.message };
  }
  let fallback = await supabase
    .from("profiles")
    .select("*")
    .eq("is_approved", true)
    .eq("show_in_directory", true)
    .order("points", { ascending: false });
  if (fallback.error && isMissingColumn(fallback.error)) {
    fallback = await supabase
      .from("profiles")
      .select("*")
      .eq("is_approved", true)
      .order("points", { ascending: false });
  }
  if (fallback.error) return { data: [], error: fallback.error.message };
  return {
    data: ((fallback.data || []) as Profile[])
      .filter((row) => listedInDirectory(row))
      .map((row) => publicRow(row)),
    error: null,
  };
}

export async function loadPublicProfile(
  supabase: SupabaseClient,
  id: string
): Promise<{ data: Profile | null; error: string | null }> {
  const rpc = await supabase.rpc("get_public_profile", { p_id: id });
  if (!rpc.error) {
    const row = Array.isArray(rpc.data) ? rpc.data[0] : rpc.data;
    if (!row || !listedInDirectory(row as Profile)) return { data: null, error: null };
    return { data: publicRow(row as Profile), error: null };
  }
  if (!isSetupGap(rpc.error)) {
    return { data: null, error: rpc.error.message };
  }
  let fallback = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .eq("is_approved", true)
    .eq("show_in_directory", true)
    .maybeSingle();
  if (fallback.error && isMissingColumn(fallback.error)) {
    fallback = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .eq("is_approved", true)
      .maybeSingle();
  }
  if (fallback.error) return { data: null, error: fallback.error.message };
  if (!fallback.data || !listedInDirectory(fallback.data as Profile)) return { data: null, error: null };
  return { data: publicRow(fallback.data as Profile), error: null };
}
