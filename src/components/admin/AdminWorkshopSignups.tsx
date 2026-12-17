"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Ticket } from "lucide-react";
import type { AdminWorkshopSignup } from "@/lib/workshop-signups";

function formatWhen(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-CA", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function statusClasses(status: string): string {
  if (status === "paid") return "bg-emerald-50 text-emerald-800 border-emerald-200";
  if (status === "pending") return "bg-amber-50 text-amber-900 border-amber-200";
  if (status === "expired") return "bg-slate-100 text-slate-600 border-slate-200";
  return "bg-slate-50 text-slate-700 border-slate-200";
}

function statusLabel(status: string): string {
  if (status === "paid") return "Paid";
  if (status === "pending") return "Pending checkout";
  if (status === "expired") return "Expired";
  return status;
}

export default function AdminWorkshopSignups() {
  const [rows, setRows] = useState<AdminWorkshopSignup[]>([]);
  const [counts, setCounts] = useState({ paid: 0, pending: 0, expired: 0 });
  const [includeExpired, setIncludeExpired] = useState(false);
  const [workshopFilter, setWorkshopFilter] = useState<string>("all");
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (showExpired: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const qs = showExpired ? "?includeExpired=1" : "";
      const res = await fetch(`/api/admin/workshop-signups${qs}`, { credentials: "same-origin" });
      const data = (await res.json()) as {
        success?: boolean;
        setupRequired?: boolean;
        error?: string;
        signups?: AdminWorkshopSignup[];
        counts?: { paid?: number; pending?: number; expired?: number };
      };
      if (!res.ok || !data.success) {
        if (data.setupRequired) {
          setSetupRequired(true);
          setRows([]);
          return;
        }
        throw new Error(data.error || "Could not load workshop signups.");
      }
      setSetupRequired(false);
      setRows(data.signups || []);
      setCounts({
        paid: data.counts?.paid ?? 0,
        pending: data.counts?.pending ?? 0,
        expired: data.counts?.expired ?? 0,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not load workshop signups.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(includeExpired);
  }, [load, includeExpired]);

  const workshops = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of rows) {
      if (!map.has(row.workshopEventId)) {
        map.set(row.workshopEventId, row.workshopTitle);
      }
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [rows]);

  const visible = useMemo(() => {
    if (workshopFilter === "all") return rows;
    return rows.filter((row) => row.workshopEventId === workshopFilter);
  }, [rows, workshopFilter]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <Ticket className="w-5 h-5 text-gold-600" />
        Workshop paid signups
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        People who started or completed the $10 CAD{" "}
        <Link href="/workshops" className="text-gold-700 font-medium hover:underline">
          /workshops
        </Link>{" "}
        Checkout. Paid rows are confirmed spots. Pending means checkout is still open (hold). Name
        comes from a matching member profile when one exists.
      </p>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run{" "}
          <code className="text-xs bg-gold-50 px-1 rounded">docs/workshop-signups-setup.sql</code> in
          the Supabase SQL Editor, then refresh.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-800">{counts.paid}</span> paid
              <span className="mx-1.5 text-slate-300">·</span>
              <span className="font-medium text-slate-800">{counts.pending}</span> pending
              {includeExpired && (
                <>
                  <span className="mx-1.5 text-slate-300">·</span>
                  <span className="font-medium text-slate-800">{counts.expired}</span> expired
                </>
              )}
            </p>
            <select
              value={workshopFilter}
              onChange={(e) => setWorkshopFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-gold-500"
              aria-label="Filter by workshop"
            >
              <option value="all">All workshops</option>
              {workshops.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={includeExpired}
                onChange={(e) => setIncludeExpired(e.target.checked)}
                className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              Show expired
            </label>
            <button
              type="button"
              onClick={() => void load(includeExpired)}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              {loading ? "Loading…" : "Refresh"}
            </button>
          </div>

          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

          {loading && rows.length === 0 ? (
            <p className="text-slate-500 text-sm">Loading signups…</p>
          ) : visible.length === 0 ? (
            <p className="text-slate-500 text-sm">
              {includeExpired
                ? "No workshop signups yet."
                : "No paid or pending workshop signups yet."}
            </p>
          ) : (
            <ul className="space-y-3">
              {visible.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 py-3 border-b border-slate-100 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">
                      {row.fullName || "No name on file"}
                    </p>
                    <p className="text-sm text-slate-600 break-all">
                      {row.email || "No email captured"}
                    </p>
                    <p className="text-sm text-slate-700 mt-1">
                      {row.workshopTitle}
                      {row.workshopDateLabel ? (
                        <span className="text-slate-500"> · {row.workshopDateLabel}</span>
                      ) : null}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Signed up {formatWhen(row.createdAt)}
                      {row.status === "paid" ? (
                        <>
                          <span className="mx-1">·</span>
                          Paid {formatWhen(row.paidAt)}
                        </>
                      ) : null}
                    </p>
                  </div>
                  <span
                    className={`inline-flex self-start shrink-0 px-2.5 py-1 rounded-md border text-xs font-semibold ${statusClasses(row.status)}`}
                  >
                    {statusLabel(row.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
