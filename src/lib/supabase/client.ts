import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./env";

/**
 * Browser-only Supabase client. Safe to call from useEffect and event handlers.
 * Do not call during React render on the server (SSR) — that can cause a 500.
 */
export function createClient() {
  const url = supabaseUrl();
  const key = supabaseAnonKey();
  if (!url || !key) {
    throw new Error(
      "Supabase URL and anonymous/publishable key required. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from the Vercel integration) in your environment."
    );
  }
  return createBrowserClient(url, key);
}
