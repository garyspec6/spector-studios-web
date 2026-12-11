/**
 * Resolve Supabase URL and publishable (anon) key.
 *
 * Env vars win when they point at a live project. The retired
 * dyfixrrhxadrjdrzhvtn host is ignored even if Vercel still inlines it,
 * so this site can talk to the live project without dashboard access.
 *
 * Fallbacks are the public API URL and publishable key only. Never a secret.
 */

const LIVE_SUPABASE_URL = "https://toyawzcscrtxpakplpiy.supabase.co";
const LIVE_PUBLISHABLE_KEY =
  "sb_publishable_lQYeqoPL4ewUOY8lLBiNog_aKTu0uHG";

const RETIRED_SUPABASE_REF = "dyfixrrhxadrjdrzhvtn";

function trimEnv(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function isRetiredSupabaseUrl(url: string | undefined): boolean {
  if (!url) return false;
  return url.toLowerCase().includes(RETIRED_SUPABASE_REF);
}

function envUrl(): string | undefined {
  return trimEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) ?? trimEnv(process.env.SUPABASE_URL);
}

function envPublishableKey(): string | undefined {
  return (
    trimEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ??
    trimEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ??
    trimEnv(process.env.SUPABASE_PUBLISHABLE_KEY)
  );
}

export function supabaseUrl(): string {
  const fromEnv = envUrl();
  if (fromEnv && !isRetiredSupabaseUrl(fromEnv)) return fromEnv;
  return LIVE_SUPABASE_URL;
}

export function supabaseAnonKey(): string {
  // Retired host in Vercel means the inlined key is for that dead project too.
  if (isRetiredSupabaseUrl(envUrl())) return LIVE_PUBLISHABLE_KEY;
  return envPublishableKey() ?? LIVE_PUBLISHABLE_KEY;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl() && supabaseAnonKey());
}
