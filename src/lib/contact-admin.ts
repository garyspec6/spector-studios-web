import { createClient } from "@/lib/supabase/client";
import { isMissingRpc } from "@/lib/supabase/missing";

type RpcResult = { success?: boolean; error?: string } | null;

function assertOk(data: unknown, error: { message: string } | null, fallback: string): void {
  if (error) {
    if (isMissingRpc(error)) {
      throw new Error("Run docs/contact-messages-admin-setup.sql (setup order step 31), then refresh.");
    }
    throw new Error(fallback);
  }
  const row = data as RpcResult;
  if (!row || row.success !== true) {
    throw new Error(row?.error || fallback);
  }
}

export async function adminArchiveContactMessage(id: string, archived: boolean): Promise<void> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_archive_contact_message", {
    p_id: id,
    p_archived: archived,
  });
  assertOk(data, error, archived ? "Could not archive that message." : "Could not restore that message.");
}

export async function adminDeleteContactMessage(id: string): Promise<void> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_delete_contact_message", { p_id: id });
  assertOk(data, error, "Could not delete that message.");
}
