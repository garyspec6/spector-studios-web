"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSetupGap } from "@/lib/supabase/missing";

type OptInRow = {
  id: string;
  email: string;
  opted_in: boolean;
  source: string | null;
  created_at: string;
  updated_at: string;
};

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export default function AdminWorkshopNotifyList() {
  const [rows, setRows] = useState<OptInRow[]>([]);
  const [setupGap, setSetupGap] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data, error: loadError } = await supabase
      .from("workshop_announcement_opt_ins")
      .select("id,email,opted_in,source,created_at,updated_at")
      .eq("opted_in", true)
      .order("updated_at", { ascending: false });
    if (loadError) {
      setSetupGap(isSetupGap(loadError));
      setRows([]);
      return;
    }
    setSetupGap(false);
    setRows((data || []) as OptInRow[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function downloadCsv() {
    const header = "email,source,opted_in_at";
    const body = rows
      .map((row) =>
        [
          csvEscape(row.email),
          csvEscape(row.source || ""),
          csvEscape(row.updated_at),
        ].join(",")
      )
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
    const text = rows.map((row) => row.email).join("\n");
    try {
      await navigator.clipboard.writeText(text);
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
    } finally {
      setBusyEmail(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Mail className="w-5 h-5 text-gold-600" />
        Workshop announcement emails
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        People who opted in on{" "}
        <Link href="/workshops" className="text-gold-700 font-medium hover:underline">
          Workshops
        </Link>{" "}
        or their profile. This list is off by default for everyone; only explicit opt in is stored.
        Copy or download to send workshop news.
      </p>
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      {setupGap ? (
        <p className="text-slate-500">
          Could not load the list. Run{" "}
          <code className="text-xs bg-gold-50 px-1 rounded">
            docs/workshop-announcement-opt-in-setup.sql
          </code>{" "}
          (setup order step 32) in the SQL Editor, then refresh.
        </p>
      ) : rows.length === 0 ? (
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
                <div>
                  <p className="text-sm font-semibold text-cloud-dusk">{row.email}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {row.source ? `${row.source} · ` : ""}
                    {new Date(row.updated_at).toLocaleString()}
                  </p>
                </div>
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
    </section>
  );
}
