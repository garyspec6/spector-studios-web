import type { SupabaseClient } from "@supabase/supabase-js";
import { isSetupGap } from "@/lib/supabase/missing";

export type SignupCodeKind = "donor" | "partner";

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
