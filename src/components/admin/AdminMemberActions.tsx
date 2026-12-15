"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSetupGap } from "@/lib/supabase/missing";
import { parseAccountStatus, type AccountStatus } from "@/lib/account-status";
import type { AdminMemberRecord } from "@/lib/admin-members";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

export default function AdminMemberActions({
  member,
  currentUserId,
  onChanged,
}: {
  member: AdminMemberRecord;
  currentUserId?: string | null;
  onChanged: (next: Partial<AdminMemberRecord> | "deleted") => void;
}) {
  const status: AccountStatus = parseAccountStatus(member.account_status, member.is_approved);
  const locked = Boolean(member.is_admin) || member.id === currentUserId;
  const [dialog, setDialog] = useState<"kick" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runRpc(name: string, args: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc(name, args);
      if (rpcError) {
        if (isSetupGap(rpcError)) {
          throw new Error("Run member-moderation-setup.sql in the Supabase SQL Editor, then refresh.");
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not update that member.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update that member.");
      throw err;
    } finally {
      setBusy(false);
    }
  }

  if (locked) {
    return (
      <p className="text-xs text-slate-500">
        Administrators cannot remove themselves or other administrators.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {status === "suspended" || status === "rejected" ? (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void runRpc("admin_reinstate_member", { p_profile_id: member.id })
                .then(() =>
                  onChanged({ is_approved: true, account_status: "approved", account_status_reason: null })
                )
                .catch(() => undefined)
            }
            className="px-4 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
          >
            Reinstate
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => setDialog("kick")}
            className="px-4 py-2 rounded-lg border border-red-200 text-red-800 text-sm font-medium hover:bg-red-50 disabled:opacity-60"
          >
            Remove
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => setDialog("delete")}
          className="px-4 py-2 rounded-lg border border-red-300 text-red-800 text-sm font-medium hover:bg-red-50 disabled:opacity-60"
        >
          Delete permanently
        </button>
      </div>

      {dialog === "kick" && (
        <ConfirmDialog
          title="Remove this member?"
          body="They will be signed out of member areas and cannot use the site as a member. You can reinstate them later."
          confirmLabel="Remove member"
          reasonLabel="Reason (optional)"
          busy={busy}
          onClose={() => setDialog(null)}
          onConfirm={(reason) => {
            void runRpc("admin_suspend_member", { p_profile_id: member.id, p_reason: reason || null })
              .then(() => {
                onChanged({
                  is_approved: false,
                  account_status: "suspended",
                  account_status_reason: reason || null,
                });
                setDialog(null);
              })
              .catch(() => undefined);
          }}
        />
      )}
      {dialog === "delete" && (
        <ConfirmDialog
          title="Delete this member permanently?"
          body="This removes their profile and related records. It cannot be undone. Type their email to confirm."
          confirmLabel="Delete permanently"
          matchText={member.email || member.id}
          matchHint={member.email ? `Type ${member.email} to confirm` : "Type the member id to confirm"}
          busy={busy}
          onClose={() => setDialog(null)}
          onConfirm={() => {
            void (async () => {
              setBusy(true);
              setError(null);
              try {
                const res = await fetch(`/api/admin/members/${member.id}`, { method: "DELETE" });
                const json = (await res.json()) as { success?: boolean; error?: string };
                if (!res.ok || !json.success) {
                  throw new Error(json.error || "Could not delete that member.");
                }
                onChanged("deleted");
                setDialog(null);
              } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Could not delete that member.");
              } finally {
                setBusy(false);
              }
            })();
          }}
        />
      )}
    </div>
  );
}
