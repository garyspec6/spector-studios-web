import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";
import { isSetupGap } from "@/lib/supabase/missing";
import { stripHiddenPhone } from "@/lib/profile-visibility";
import { memberTextIsBlocked } from "@/lib/moderation";

function scrubBlockedProfile(profile: Profile): Profile {
  return {
    ...profile,
    full_name: memberTextIsBlocked(profile.full_name) ? null : profile.full_name,
    bio: memberTextIsBlocked(profile.bio) ? null : profile.bio,
    availability: memberTextIsBlocked(profile.availability) ? null : profile.availability,
  };
}

export async function loadPublicProfiles(supabase: SupabaseClient): Promise<{
  data: Profile[];
  error: string | null;
}> {
  const rpc = await supabase.rpc("get_public_profiles");
  if (!rpc.error) {
    return {
      data: ((rpc.data || []) as Profile[]).map((row) => scrubBlockedProfile(stripHiddenPhone(row))),
      error: null,
    };
  }
  if (!isSetupGap(rpc.error)) {
    return { data: [], error: rpc.error.message };
  }
  const fallback = await supabase
    .from("profiles")
    .select("*")
    .eq("is_approved", true)
    .order("points", { ascending: false });
  if (fallback.error) return { data: [], error: fallback.error.message };
  return {
    data: ((fallback.data || []) as Profile[]).map((row) => scrubBlockedProfile(stripHiddenPhone(row))),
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
    return { data: row ? scrubBlockedProfile(stripHiddenPhone(row as Profile)) : null, error: null };
  }
  if (!isSetupGap(rpc.error)) {
    return { data: null, error: rpc.error.message };
  }
  const fallback = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .eq("is_approved", true)
    .maybeSingle();
  if (fallback.error) return { data: null, error: fallback.error.message };
  return { data: fallback.data ? scrubBlockedProfile(stripHiddenPhone(fallback.data as Profile)) : null, error: null };
}
