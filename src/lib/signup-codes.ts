import type { SupabaseClient } from "@supabase/supabase-js";
import { isMissingRelation, isSetupGap } from "@/lib/supabase/missing";

export type SignupCodeKind = "donor" | "partner";

export const SIGNUP_CODES_SQL_HINT =
  "Run docs/signup-codes-setup.sql (setup order step 24) in the SQL Editor, then try again.";

export const PLATFORM_SETTINGS_THEN_CODES_HINT =
  "The platform_settings table is not in the database API yet. Run docs/platform-settings-setup.sql (setup order step 9), then docs/signup-codes-setup.sql (setup order step 24) in the SQL Editor, then try again.";

function postgrestCode(err: unknown): string {
  if (err && typeof err === "object" && "code" in err && typeof (err as { code: unknown }).code === "string") {
    return (err as { code: string }).code;
  }
  return "";
}

function setupHintFor(err: unknown): string {
  const code = postgrestCode(err);
  if (isMissingRelation(err)) {
    return code
      ? `${PLATFORM_SETTINGS_THEN_CODES_HINT} (${code})`
      : PLATFORM_SETTINGS_THEN_CODES_HINT;
  }
  return code ? `${SIGNUP_CODES_SQL_HINT} (${code})` : SIGNUP_CODES_SQL_HINT;
}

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

  const { data, error } = await supabase
    .from("platform_settings")
    .update({
      partner_signup_code: partner,
      donor_signup_code: donor,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("partner_signup_code, donor_signup_code")
    .maybeSingle();
  if (!error && data) return { ok: true };
  if (error && isSetupGap(error)) {
    return { ok: false, setupRequired: true, error: setupHintFor(error) };
  }
  if (rpc.error && isSetupGap(rpc.error)) {
    return { ok: false, setupRequired: true, error: setupHintFor(rpc.error) };
  }
  return {
    ok: false,
    setupRequired: false,
    error: "Could not save those codes. Confirm you are signed in as admin.",
  };
}
