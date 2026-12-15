"use client";

import { useState } from "react";
import Link from "next/link";
import { UserCheck } from "lucide-react";
import { formatRoleLabel } from "@/lib/member-roles";
import AdminMemberDetail from "@/components/admin/AdminMemberDetail";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import type { AdminMemberRecord } from "@/lib/admin-members";

export default function AdminPendingProfiles({
  profiles,
  approving,
  onApprove,
  onReject,
}: {
  profiles: AdminMemberRecord[];
  approving: string | null;
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <UserCheck className="w-5 h-5" />
        Pending profile approvals
      </h2>
      {profiles.length === 0 ? (
        <p className="text-slate-500">No pending approvals.</p>
      ) : (
        <ul className="space-y-3">
          {profiles.map((p) => {
            const open = openId === p.id;
            return (
              <li key={p.id} className="border-b border-slate-100 last:border-0 pb-3">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <p className="font-medium">{p.full_name || "No name"}</p>
                    <p className="text-sm text-slate-600">{p.email}</p>
                    <p className="text-xs text-slate-500">{formatRoleLabel(p.role)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : p.id)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
                    >
                      {open ? "Hide details" : "Full information"}
                    </button>
                    <Link
                      href={`/admin/members/${p.id}`}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => onApprove(p.id)}
                      disabled={!!approving}
                      className="px-4 py-2 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
                    >
                      {approving === `profile-${p.id}` ? "..." : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectId(p.id)}
                      disabled={!!approving}
                      className="px-4 py-2 rounded-lg border border-red-200 text-red-800 font-medium hover:bg-red-50 disabled:opacity-60"
                    >
                      {approving === `reject-${p.id}` ? "..." : "Decline"}
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/80 p-4">
                    <AdminMemberDetail member={p} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {rejectId && (
        <ConfirmDialog
          title="Decline this signup?"
          body="They will see that the account was not approved and cannot use member areas. You can reinstate them later from Members."
          confirmLabel="Decline signup"
          reasonLabel="Reason (optional, shown to the member)"
          busy={!!approving}
          onClose={() => setRejectId(null)}
          onConfirm={(reason) => {
            onReject(rejectId, reason);
            setRejectId(null);
          }}
        />
      )}
    </section>
  );
}
