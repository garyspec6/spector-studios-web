import type { SupabaseClient } from "@supabase/supabase-js";
import { isMissingColumn, missingColumnName } from "@/lib/supabase/missing";

const KEEP_ALWAYS = new Set([
  "full_name",
  "role",
  "bio",
  "demo_reel_url",
  "location",
  "phone",
  "updated_at",
  "accepted_legal_at",
]);

/**
 * PATCH a row. If PostgREST/Postgres rejects an unknown column, drop only that
 * column and retry so newer show_* flags still persist.
 */
export async function updateOmittingMissingColumns(
  supabase: SupabaseClient,
  table: string,
  id: string,
  payload: Record<string, unknown>
): Promise<{ error: { message: string } | null; saved: Record<string, unknown> }> {
  const data: Record<string, unknown> = { ...payload };
  for (let attempt = 0; attempt < 40; attempt++) {
    const { error } = await supabase.from(table).update(data).eq("id", id);
    if (!error) return { error: null, saved: data };
    if (!isMissingColumn(error)) return { error, saved: data };
    const named = missingColumnName(error);
    if (named && named in data && !KEEP_ALWAYS.has(named)) {
      delete data[named];
      continue;
    }
    const drop = [...Object.keys(data)].reverse().find((key) => !KEEP_ALWAYS.has(key));
    if (!drop) return { error, saved: data };
    delete data[drop];
  }
  return { error: { message: "Could not save this profile." }, saved: data };
}
