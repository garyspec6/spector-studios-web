import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-only Supabase client. Safe to call from useEffect and event handlers.
 * Do not call during React render on the server (SSR) — that can cause a 500.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase URL and anon key required. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local in the web folder."
    );
  }
  return createBrowserClient(url, key);
}
