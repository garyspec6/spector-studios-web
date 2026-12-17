"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isMissingColumn, isSetupGap } from "@/lib/supabase/missing";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { adminArchiveContactMessage, adminDeleteContactMessage } from "@/lib/contact-admin";

type ContactRow = {
  id: string;
  email: string;
  message: string;
  created_at: string;
  archived: boolean;
};

export default function AdminContactInbox() {
  const [rows, setRows] = useState<ContactRow[]>([]);
  const [setupGap, setSetupGap] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(async (archivedView: boolean) => {
    const supabase = createClient();
    const withFlag = await supabase
      .from("contact_messages")
      .select("id,email,message,created_at,archived")
      .eq("archived", archivedView)
      .order("created_at", { ascending: false })
      .limit(50);
    if (!withFlag.error) {
      setSetupGap(false);
      setRows(
        ((withFlag.data || []) as ContactRow[]).map((row) => ({
          ...row,
          archived: Boolean(row.archived),
        }))
      );
      return;
    }
    if (isMissingColumn(withFlag.error)) {
      const legacy = await supabase
        .from("contact_messages")
        .select("id,email,message,created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (!legacy.error) {
        setSetupGap(false);
        setRows(
          ((legacy.data || []) as Omit<ContactRow, "archived">[]).map((row) => ({
            ...row,
            archived: false,
          }))
        );
        return;
      }
    }
    setSetupGap(isSetupGap(withFlag.error));
    setRows([]);
  }, []);

  useEffect(() => {
    void load(showArchived);
  }, [load, showArchived]);

  async function archive(id: string, archived: boolean) {
    setBusyId(id);
    setError(null);
    try {
      await adminArchiveContactMessage(id, archived);
      setRows((current) => current.filter((row) => row.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update that message.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Mail className="w-5 h-5 text-gold-600" />
        Contact us (submissions)
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Messages from the public{" "}
        <Link href="/contact" className="text-gold-700 font-medium hover:underline">
          Contact
        </Link>{" "}
        page: email and note (max 150 characters each submission). Archive hides a note from this
        inbox. Restore brings it back. Delete removes it permanently.
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          onClick={() => setShowArchived(false)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
            !showArchived
              ? "bg-gold-600 text-white"
              : "border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          Inbox
        </button>
        <button
          type="button"
          onClick={() => setShowArchived(true)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
            showArchived
              ? "bg-gold-600 text-white"
              : "border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          Archived
        </button>
      </div>
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      {setupGap ? (
        <p className="text-slate-500">
          Could not load messages. Run{" "}
          <code className="text-xs bg-gold-50 px-1 rounded">docs/contact-messages-setup.sql</code>{" "}
          (setup order step 6) in the SQL Editor, then refresh. Archive and delete need{" "}
          <code className="text-xs bg-gold-50 px-1 rounded">docs/contact-messages-admin-setup.sql</code>{" "}
          (step 31) if you already ran an older step 6.
        </p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500">
          {showArchived ? "No archived messages." : "No messages yet."}
        </p>
      ) : (
        <ul className="space-y-4">
          {rows.map((c) => (
            <li key={c.id} className="border border-slate-100 rounded-lg p-4 bg-slate-50/50">
              <p className="text-sm font-semibold text-cloud-dusk">{c.email}</p>
              <p className="text-slate-700 text-sm mt-2 whitespace-pre-wrap">{c.message}</p>
              <p className="text-xs text-slate-400 mt-2">{new Date(c.created_at).toLocaleString()}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {showArchived ? (
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => void archive(c.id, false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-white disabled:opacity-60"
                  >
                    Restore
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => void archive(c.id, true)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-white disabled:opacity-60"
                  >
                    Archive
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === c.id}
                  onClick={() => {
                    setError(null);
                    setDeleteId(c.id);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-red-200 text-red-800 text-sm font-medium hover:bg-red-50 disabled:opacity-60"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deleteId && (
        <ConfirmDialog
          title="Delete this message?"
          body="This removes the contact note permanently. It cannot be undone."
          confirmLabel="Delete message"
          busy={busyId === deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={() => {
            void (async () => {
              setBusyId(deleteId);
              setError(null);
              try {
                await adminDeleteContactMessage(deleteId);
                setRows((current) => current.filter((row) => row.id !== deleteId));
                setDeleteId(null);
              } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Could not delete that message.");
              } finally {
                setBusyId(null);
              }
            })();
          }}
        />
      )}
    </section>
  );
}
