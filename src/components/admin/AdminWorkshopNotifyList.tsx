"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isMissingColumn, isSetupGap } from "@/lib/supabase/missing";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  WINTER_WORKSHOP_ANNOUNCE_BODY,
  WINTER_WORKSHOP_ANNOUNCE_SUBJECT,
} from "@/lib/workshop-announce-copy";

type AnnounceAudience = "opt_ins" | "members";

type OptInRow = {
  id: string;
  email: string;
  opted_in: boolean;
  source: string | null;
  created_at: string;
  updated_at: string;
  admin_seen_at: string | null;
};

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export default function AdminWorkshopNotifyList() {
  const [rows, setRows] = useState<OptInRow[]>([]);
  const [setupGap, setSetupGap] = useState(false);
  const [canAck, setCanAck] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [busyAck, setBusyAck] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [audience, setAudience] = useState<AnnounceAudience>("opt_ins");
  const [memberCount, setMemberCount] = useState<number | null>(null);
  const [memberCountError, setMemberCountError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const withSeen = await supabase
      .from("workshop_announcement_opt_ins")
      .select("id,email,opted_in,source,created_at,updated_at,admin_seen_at")
      .eq("opted_in", true)
      .order("updated_at", { ascending: false });
    if (!withSeen.error) {
      setSetupGap(false);
      setCanAck(true);
      setRows(
        ((withSeen.data || []) as OptInRow[]).map((row) => ({
          ...row,
          admin_seen_at: row.admin_seen_at ?? null,
        }))
      );
      return;
    }
    if (isMissingColumn(withSeen.error)) {
      const legacy = await supabase
        .from("workshop_announcement_opt_ins")
        .select("id,email,opted_in,source,created_at,updated_at")
        .eq("opted_in", true)
        .order("updated_at", { ascending: false });
      if (!legacy.error) {
        setSetupGap(false);
        setCanAck(false);
        setRows(
          ((legacy.data || []) as Omit<OptInRow, "admin_seen_at">[]).map((row) => ({
            ...row,
            admin_seen_at: null,
          }))
        );
        return;
      }
    }
    setSetupGap(isSetupGap(withSeen.error));
    setRows([]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/workshop-announce", { credentials: "same-origin" });
        const data = (await res.json()) as {
          success?: boolean;
          members?: number;
          membersError?: string | null;
        };
        if (cancelled) return;
        if (!res.ok || !data.success) {
          setMemberCountError(data.membersError || "Could not count approved members.");
          return;
        }
        setMemberCount(typeof data.members === "number" ? data.members : 0);
        setMemberCountError(data.membersError || null);
      } catch {
        if (!cancelled) setMemberCountError("Could not count approved members.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const unseen = useMemo(
    () => (canAck ? rows.filter((row) => !row.admin_seen_at) : rows),
    [rows, canAck]
  );
  const optedInEmails = useMemo(() => rows.map((row) => row.email), [rows]);

  function downloadCsv() {
    const header = "email,source,opted_in_at";
    const body = rows
      .map((row) => [csvEscape(row.email), csvEscape(row.source || ""), csvEscape(row.updated_at)].join(","))
      .join("\n");
    const blob = new Blob([`${header}\n${body}\n`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workshop-announcement-opt-ins.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyEmails() {
    try {
      await navigator.clipboard.writeText(optedInEmails.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy emails.");
    }
  }

  async function optOut(email: string) {
    setBusyEmail(email);
    setError(null);
    try {
      const supabase = createClient();
      const { error: rpcError } = await supabase.rpc("opt_out_workshop_announcement", {
        p_email: email,
      });
      if (rpcError) {
        setError(rpcError.message);
        return;
      }
      setRows((current) => current.filter((row) => row.email !== email));
      setSelected((current) => current.filter((item) => item !== email));
    } finally {
      setBusyEmail(null);
    }
  }

  async function ack(id: string) {
    setBusyAck(id);
    setError(null);
    try {
      const supabase = createClient();
      const { error: rpcError } = await supabase.rpc("admin_ack_workshop_opt_in", { p_id: id });
      if (rpcError) {
        setError(
          isSetupGap(rpcError)
            ? "Run docs/workshop-opt-in-admin-notify-setup.sql (setup order step 34), then refresh."
            : rpcError.message
        );
        return;
      }
      setRows((current) =>
        current.map((row) => (row.id === id ? { ...row, admin_seen_at: new Date().toISOString() } : row))
      );
    } finally {
      setBusyAck(null);
    }
  }

  async function ackAll() {
    setBusyAck("all");
    setError(null);
    try {
      const supabase = createClient();
      const { error: rpcError } = await supabase.rpc("admin_ack_all_workshop_opt_ins");
      if (rpcError) {
        setError(
          isSetupGap(rpcError)
            ? "Run docs/workshop-opt-in-admin-notify-setup.sql (setup order step 34), then refresh."
            : rpcError.message
        );
        return;
      }
      const now = new Date().toISOString();
      setRows((current) => current.map((row) => ({ ...row, admin_seen_at: row.admin_seen_at || now })));
    } finally {
      setBusyAck(null);
    }
  }

  async function sendAnnouncement() {
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      const payload: {
        subject: string;
        text: string;
        audience: AnnounceAudience;
        emails?: string[];
      } = {
        subject: subject.trim(),
        text: message.trim(),
        audience,
      };
      if (audience === "opt_ins" && selected.length > 0) payload.emails = selected;
      const res = await fetch("/api/admin/workshop-announce", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let data: {
        success?: boolean;
        error?: string;
        sent?: number;
        failed?: number;
        audience?: string;
      } = {};
      const raw = await res.text();
      try {
        data = raw ? (JSON.parse(raw) as typeof data) : {};
      } catch {
        setError(
          res.status === 401 || res.status === 403
            ? "Sign in again as admin, then retry send."
            : "Could not send. The server did not return a usable error."
        );
        return;
      }
      if (!res.ok || !data.success) {
        setError(data.error || "Could not send.");
        return;
      }
      const who =
        data.audience === "members"
          ? "approved member"
          : "opted in";
      setNotice(
        data.failed
          ? `Sent ${data.sent}. ${data.failed} did not send.`
          : `Sent to ${data.sent} ${who} ${data.sent === 1 ? "address" : "addresses"}.`
      );
      setSubject("");
      setMessage("");
      setSelected([]);
    } catch {
      setError("Could not send.");
    } finally {
      setSending(false);
      setConfirmSend(false);
    }
  }

  const sendCount =
    audience === "members"
      ? memberCount ?? 0
      : selected.length > 0
        ? selected.length
        : optedInEmails.length;
  const canSend =
    audience === "members"
      ? (memberCount ?? 0) > 0
      : optedInEmails.length > 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <Mail className="w-5 h-5 text-gold-600" />
        Workshop email opt ins
        {unseen.length > 0 ? (
          <span className="text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-full bg-gold-200 text-gold-900">
            {unseen.length} new
          </span>
        ) : null}
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        New opt ins land here so you do not have to hunt for them. You can email workshop news to
        people who checked the box on{" "}
        <Link href="/workshops" className="text-gold-700 font-medium hover:underline">
          Workshops
        </Link>
        , or choose <strong className="font-semibold text-cloud-dusk">All approved members</strong>{" "}
        below for a full-member send. Replies go to spectorstudiosproductions@gmail.com. Sending uses
        Resend from a verified domain you set as WORKSHOP_FROM_EMAIL (not Gmail).
      </p>
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      {notice && <p className="text-sm text-gold-800 mb-3">{notice}</p>}
      {setupGap ? (
        <p className="text-slate-500">
          Could not load the list. Run{" "}
          <code className="text-xs bg-gold-50 px-1 rounded">docs/workshop-announcement-opt-in-setup.sql</code>{" "}
          (setup order step 32) in the SQL Editor, then refresh. Mark seen needs{" "}
          <code className="text-xs bg-gold-50 px-1 rounded">docs/workshop-opt-in-admin-notify-setup.sql</code>{" "}
          (step 34) if you already ran an older step 32.
        </p>
      ) : (
        <>
          <div className="rounded-lg border border-gold-200 bg-gold-50/70 p-4 mb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-semibold text-cloud-dusk text-sm">New opt ins</h3>
              {canAck && unseen.length > 0 ? (
                <button
                  type="button"
                  disabled={busyAck === "all"}
                  onClick={() => void ackAll()}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
                >
                  Mark all seen
                </button>
              ) : null}
            </div>
            {unseen.length === 0 ? (
              <p className="text-slate-500 text-sm">No new workshop opt ins.</p>
            ) : (
              <ul className="space-y-3">
                {unseen.map((row) => (
                  <li
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-gold-200/80 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-cloud-dusk">{row.email}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {row.source ? `${row.source} · ` : ""}
                        {new Date(row.updated_at).toLocaleString()}
                      </p>
                    </div>
                    {canAck ? (
                      <button
                        type="button"
                        disabled={busyAck === row.id}
                        onClick={() => void ack(row.id)}
                        className="px-3 py-1.5 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
                      >
                        {busyAck === row.id ? "..." : "Mark seen"}
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {!canAck ? (
              <p className="text-xs text-slate-500 mt-3">
                Run{" "}
                <code className="bg-gold-100 px-1 rounded">docs/workshop-opt-in-admin-notify-setup.sql</code>{" "}
                (step 34) to mark opt ins seen.
              </p>
            ) : null}
          </div>

          <form
            className="rounded-lg border border-slate-200 p-4 mb-5 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setConfirmSend(true);
            }}
          >
            <h3 className="font-semibold text-cloud-dusk text-sm">Send a workshop email</h3>
            <p className="text-xs text-slate-500">
              Sends one address at a time via Resend. Replies go to
              spectorstudiosproductions@gmail.com. Needs RESEND_API_KEY and WORKSHOP_FROM_EMAIL on a
              domain verified in Resend. Gmail cannot be the From address.
            </p>
            <fieldset className="space-y-2">
              <legend className="block text-sm font-medium text-slate-700 mb-1">Audience</legend>
              <label className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="radio"
                  name="workshop-announce-audience"
                  checked={audience === "opt_ins"}
                  onChange={() => setAudience("opt_ins")}
                  className="mt-1 border-slate-300 text-gold-600 focus:ring-gold-500"
                />
                <span>
                  Workshop opt-ins only ({optedInEmails.length})
                  <span className="block text-xs text-slate-500">
                    People who checked the box on Workshops. You can narrow with the checkboxes below.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="radio"
                  name="workshop-announce-audience"
                  checked={audience === "members"}
                  onChange={() => setAudience("members")}
                  className="mt-1 border-slate-300 text-gold-600 focus:ring-gold-500"
                />
                <span>
                  All approved members
                  {memberCount != null ? ` (${memberCount})` : ""}
                  <span className="block text-xs text-slate-500">
                    Every approved profile with an email. Use this for the new-year Winter workshop
                    announcement.
                  </span>
                </span>
              </label>
              {memberCountError ? (
                <p className="text-xs text-red-600">{memberCountError}</p>
              ) : null}
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSubject(WINTER_WORKSHOP_ANNOUNCE_SUBJECT);
                  setMessage(WINTER_WORKSHOP_ANNOUNCE_BODY);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
              >
                Use Winter 2026 suggested copy
              </button>
            </div>
            <div>
              <label htmlFor="workshop-announce-subject" className="block text-sm font-medium text-slate-700 mb-1">
                Subject
              </label>
              <input
                id="workshop-announce-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                maxLength={120}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <div>
              <label htmlFor="workshop-announce-body" className="block text-sm font-medium text-slate-700 mb-1">
                Message
              </label>
              <textarea
                id="workshop-announce-body"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                maxLength={4000}
                rows={8}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 resize-y"
              />
            </div>
            <p className="text-xs text-slate-500">
              {audience === "members"
                ? `Will send to all ${memberCount ?? "…"} approved member ${
                    memberCount === 1 ? "address" : "addresses"
                  }.`
                : selected.length > 0
                  ? `Will send to ${selected.length} selected ${selected.length === 1 ? "address" : "addresses"}.`
                  : `Will send to all ${optedInEmails.length} opted in ${optedInEmails.length === 1 ? "address" : "addresses"}.`}
            </p>
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={sending || !canSend || !subject.trim() || !message.trim()}
              className="px-4 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </form>

          {rows.length === 0 ? (
            <p className="text-slate-500">No opted in emails yet.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => void copyEmails()}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
                >
                  {copied ? "Copied" : "Copy emails"}
                </button>
                <button
                  type="button"
                  onClick={downloadCsv}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
                >
                  Download CSV
                </button>
              </div>
              <ul className="space-y-3">
                {rows.map((row) => (
                  <li
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-slate-100 last:border-0"
                  >
                    <label className="flex items-start gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={selected.includes(row.email)}
                        onChange={(e) => {
                          setSelected((current) =>
                            e.target.checked
                              ? [...current, row.email]
                              : current.filter((item) => item !== row.email)
                          );
                        }}
                        className="mt-1 rounded border-slate-300 text-gold-600 focus:ring-gold-500"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-cloud-dusk">{row.email}</span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          {row.source ? `${row.source} · ` : ""}
                          {new Date(row.updated_at).toLocaleString()}
                          {canAck && !row.admin_seen_at ? " · new" : ""}
                        </span>
                      </span>
                    </label>
                    <button
                      type="button"
                      disabled={busyEmail === row.email}
                      onClick={() => void optOut(row.email)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-white disabled:opacity-60"
                    >
                      {busyEmail === row.email ? "..." : "Opt out"}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
      {confirmSend && (
        <ConfirmDialog
          title="Send this workshop email?"
          body={
            audience === "members"
              ? `This emails ${sendCount} approved member ${
                  sendCount === 1 ? "address" : "addresses"
                }. That is every approved member with an email on file, not only workshop opt-ins. Replies go to spectorstudiosproductions@gmail.com.`
              : `This emails ${sendCount} opted in ${
                  sendCount === 1 ? "address" : "addresses"
                }. Only people who opted in will receive it. Replies go to spectorstudiosproductions@gmail.com.`
          }
          confirmLabel={audience === "members" ? "Send to all members" : "Send email"}
          tone="gold"
          busy={sending}
          onClose={() => setConfirmSend(false)}
          onConfirm={() => {
            void sendAnnouncement();
          }}
        />
      )}
    </section>
  );
}
