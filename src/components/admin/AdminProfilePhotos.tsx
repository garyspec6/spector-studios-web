"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSetupGap } from "@/lib/supabase/missing";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import StoragePhoto from "@/components/profile/StoragePhoto";
import { photoKindLabel } from "@/lib/profile-photos";

type PendingPhoto = {
  id: string;
  profile_id: string;
  kind: string;
  storage_path: string;
  created_at: string;
  full_name: string | null;
  email: string | null;
};

export default function AdminProfilePhotos() {
  const [rows, setRows] = useState<PendingPhoto[]>([]);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const { data, error: loadError } = await supabase.rpc("get_pending_profile_images");
    if (loadError) {
      if (isSetupGap(loadError)) {
        setSetupRequired(true);
        return;
      }
      setError(loadError.message);
      return;
    }
    setSetupRequired(false);
    setRows((data || []) as PendingPhoto[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function review(id: string, status: "approved" | "rejected", reason?: string) {
    setBusy(`${status}-${id}`);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("admin_review_profile_image", {
        p_id: id,
        p_status: status,
        p_reason: reason || null,
      });
      if (rpcError) throw rpcError;
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not update that photo.");
      setRows((list) => list.filter((row) => row.id !== id));
      setRejectId(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update that photo.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <ImageIcon className="w-5 h-5 text-gold-600" />
        Pending profile photos
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Approve a headshot or company logo before it appears on a public profile. Rejected uploads stay
        off the directory.
      </p>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run profile-photos-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500 text-sm">No photos waiting for review.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li
              key={row.id}
              className="border border-slate-100 rounded-lg p-4 flex flex-col sm:flex-row gap-4"
            >
              <StoragePhoto
                path={row.storage_path}
                version={row.id}
                alt=""
                className="w-full sm:w-40 h-40 object-contain rounded-lg bg-slate-50 border border-slate-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-800">{photoKindLabel(row.kind)}</p>
                <p className="text-sm text-slate-600 mt-1">
                  {row.full_name || "No name"} · {row.email}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Uploaded {new Date(row.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void review(row.id, "approved")}
                  disabled={!!busy}
                  className="px-4 py-2 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
                >
                  {busy === `approved-${row.id}` ? "..." : "Approve"}
                </button>
                <button
                  type="button"
                  onClick={() => setRejectId(row.id)}
                  disabled={!!busy}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {rejectId && (
        <ConfirmDialog
          title="Reject this photo"
          body="It will not appear on the public profile. The member can upload a new one."
          confirmLabel="Reject photo"
          reasonLabel="Optional note for the member"
          busy={busy === `rejected-${rejectId}`}
          onConfirm={(reason) => void review(rejectId, "rejected", reason)}
          onClose={() => setRejectId(null)}
        />
      )}
    </section>
  );
}
