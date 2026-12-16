"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSetupGap } from "@/lib/supabase/missing";
import type { AdminMemberRecord } from "@/lib/admin-members";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  identityCodeRequiredMessage,
  identityMailto,
} from "@/lib/identity-note";

type FlagKey = "is_donor" | "is_partner";
type DialogState = { key: FlagKey; next: boolean } | null;

const SETUP_HINT =
  "Run docs/signup-codes-setup.sql (setup order step 24) in the SQL Editor, then try again.";

export default function AdminMemberIdentity({ member }: { member: AdminMemberRecord }) {
  const [isDonor, setIsDonor] = useState<boolean | null>(null);
  const [isPartner, setIsPartner] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [note, setNote] = useState(identityCodeRequiredMessage(member.full_name));

  useEffect(() => {
    setNote(identityCodeRequiredMessage(member.full_name));
  }, [member.id, member.full_name]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase
        .from("profiles")
        .select("is_donor, is_partner")
        .eq("id", member.id)
        .maybeSingle();
      if (cancelled) return;
      if (loadError) {
        if (!isSetupGap(loadError)) setError(loadError.message);
        return;
      }
      setIsDonor(!!data?.is_donor);
      setIsPartner(!!data?.is_partner);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [member.id]);

  async function apply(key: FlagKey, next: boolean) {
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const args = {
        p_profile_id: member.id,
        p_is_donor: key === "is_donor" ? next : null,
        p_is_partner: key === "is_partner" ? next : null,
      };
      const { data, error: rpcError } = await supabase.rpc("admin_set_member_identity", args);
      if (!rpcError) {
        const result = data as { success?: boolean; error?: string; is_donor?: boolean; is_partner?: boolean };
        if (!result?.success) throw new Error(result?.error || "Could not update that listing.");
        setIsDonor(!!result.is_donor);
        setIsPartner(!!result.is_partner);
        setDialog(null);
        return;
      }
      if (!isSetupGap(rpcError)) throw rpcError;

      const res = await fetch(`/api/admin/members/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: next }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        is_donor?: boolean;
        is_partner?: boolean;
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error || SETUP_HINT);
      }
      if (typeof json.is_donor === "boolean") setIsDonor(json.is_donor);
      else if (key === "is_donor") setIsDonor(next);
      if (typeof json.is_partner === "boolean") setIsPartner(json.is_partner);
      else if (key === "is_partner") setIsPartner(next);
      setDialog(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update that listing.");
    } finally {
      setBusy(false);
    }
  }

  async function copyNote() {
    try {
      await navigator.clipboard.writeText(note);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const email = member.email?.trim() || "";

  return (
    <div className="border-t border-slate-100 pt-6 space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Donor and Partner</h2>
      <p className="text-sm text-slate-600">
        Public listings. Members need a signup code to choose Donor or Partner themselves. You can
        set or clear them here.
      </p>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="grid sm:grid-cols-2 gap-3">
        <FlagCard
          title="Donor"
          listed={isDonor}
          busy={busy}
          onList={() => setDialog({ key: "is_donor", next: true })}
          onClear={() => setDialog({ key: "is_donor", next: false })}
        />
        <FlagCard
          title="Partner"
          listed={isPartner}
          busy={busy}
          onList={() => setDialog({ key: "is_partner", next: true })}
          onClear={() => setDialog({ key: "is_partner", next: false })}
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-800">Ready message</p>
        <p className="text-sm text-slate-600">
          Send this when you clear a listing, or when they ask how to be classified as Donor or
          Partner.
        </p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={8}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void copyNote()}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            {copied ? "Copied" : "Copy message"}
          </button>
          {email ? (
            <a
              href={identityMailto(email, member.full_name, note)}
              className="px-4 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700"
            >
              Open email
            </a>
          ) : (
            <p className="text-sm text-slate-500 self-center">No email on this record.</p>
          )}
        </div>
      </div>

      {dialog && (
        <ConfirmDialog
          title={dialog.next ? `List as ${labelFor(dialog.key)}?` : `Remove ${labelFor(dialog.key)}?`}
          body={
            dialog.next
              ? `This lists them as ${labelFor(dialog.key)} on their public profile. They still need a signup code if they choose this themselves later.`
              : `This removes the ${labelFor(dialog.key)} listing from their public profile. They need a signup code to be listed as ${labelFor(dialog.key)} again.`
          }
          confirmLabel={dialog.next ? `List as ${labelFor(dialog.key)}` : `Remove ${labelFor(dialog.key)}`}
          tone={dialog.next ? "gold" : "danger"}
          busy={busy}
          onClose={() => setDialog(null)}
          onConfirm={() => {
            void apply(dialog.key, dialog.next);
          }}
        />
      )}
    </div>
  );
}

function labelFor(key: FlagKey): string {
  return key === "is_donor" ? "Donor" : "Partner";
}

function FlagCard({
  title,
  listed,
  busy,
  onList,
  onClear,
}: {
  title: string;
  listed: boolean | null;
  busy: boolean;
  onList: () => void;
  onClear: () => void;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <p className="text-sm text-slate-800">
        {listed === null ? "Status unknown" : listed ? "Listed" : "Not listed"}
      </p>
      <div className="flex flex-wrap gap-2">
        {listed !== true && (
          <button
            type="button"
            disabled={busy}
            onClick={onList}
            className="px-3 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
          >
            List as {title}
          </button>
        )}
        {listed !== false && (
          <button
            type="button"
            disabled={busy}
            onClick={onClear}
            className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
          >
            Remove {title}
          </button>
        )}
      </div>
    </div>
  );
}
