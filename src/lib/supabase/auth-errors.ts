import { isSupabaseConfigured } from "./env";

function rawMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string") return err;
  return "";
}

function looksLikeNetworkFailure(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("network request failed") ||
    lower.includes("load failed") ||
    lower.includes("err_name_not_resolved") ||
    lower.includes("err_connection")
  );
}

/** User-facing auth error. Maps the browser "Failed to fetch" to a setup message. */
export function authFailureMessage(err: unknown, action: "sign up" | "log in"): string {
  if (!isSupabaseConfigured()) {
    return "Accounts are not connected yet. In Vercel, add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from your Supabase project (Settings, API), then redeploy.";
  }
  const raw = rawMessage(err);
  if (looksLikeNetworkFailure(raw)) {
    return "Could not reach the account service. The Supabase project URL on this site does not respond. In Vercel, set NEXT_PUBLIC_SUPABASE_URL to a live project URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the anon public key, then redeploy.";
  }
  if (raw) return raw;
  return action === "sign up" ? "Sign up failed." : "Log in failed.";
}
