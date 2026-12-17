import type { SupabaseClient } from "@supabase/supabase-js";
import { isSetupGap } from "@/lib/supabase/missing";

export type SignupCodeKind = "donor" | "partner";

export const SIGNUP_CODES_SQL_HINT =
  "Run docs/signup-codes-setup.sql (setup order step 24) in the SQL Editor, then try again.";

export async function lookupSignupCode(
  supabase: SupabaseClient,
  code: string
): Promise<{ kind: SignupCodeKind | null; setupRequired: boolean }> {
  const trimmed = code.trim();
  if (!trimmed) return { kind: null, setupRequired: false };
  const { data, error } = await supabase.rpc("lookup_signup_code", { p_code: trimmed });
  if (error) {
    if (isSetupGap(error)) return { kind: null, setupRequired: true };
    return { kind: null, setupRequired: false };
  }
  const kind = (data as { kind?: unknown } | null)?.kind;
  if (kind === "donor" || kind === "partner") return { kind, setupRequired: false };
  return { kind: null, setupRequired: false };
}

export async function applySignupCode(
  supabase: SupabaseClient,
  code: string
): Promise<void> {
  const trimmed = code.trim();
  if (!trimmed) return;
  const { error } = await supabase.rpc("apply_signup_code", { p_code: trimmed });
  if (error && !isSetupGap(error)) {
    console.warn("[signup] apply code", error.message);
  }
}

export async function adminSaveSignupCodes(
  supabase: SupabaseClient,
  partnerCode: string,
  donorCode: string
): Promise<{ ok: true } | { ok: false; setupRequired: boolean; error: string }> {
  const partner = partnerCode.trim() || null;
  const donor = donorCode.trim() || null;

  const rpc = await supabase.rpc("admin_set_signup_codes", {
    p_partner_code: partner,
    p_donor_code: donor,
  });
  if (!rpc.error) {
    const result = rpc.data as { success?: boolean; error?: string } | null;
    if (result?.success) return { ok: true };
    if (result?.error) {
      return { ok: false, setupRequired: false, error: result.error };
    }
  } else if (!isSetupGap(rpc.error)) {
    return {
      ok: false,
      setupRequired: false,
      error: "Could not save those codes. Confirm you are signed in as admin.",
    };
  }

  const { error } = await supabase
    .from("platform_settings")
    .update({
      partner_signup_code: partner,
      donor_signup_code: donor,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (!error) return { ok: true };
  if (isSetupGap(error) || isSetupGap(rpc.error)) {
    return { ok: false, setupRequired: true, error: SIGNUP_CODES_SQL_HINT };
  }
  return {
    ok: false,
    setupRequired: false,
    error: "Could not save those codes. Confirm you are signed in as admin.",
  };
}
