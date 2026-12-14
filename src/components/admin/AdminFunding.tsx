"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Banknote } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  CAREER_STAGES,
  FUNDING_CSV_HEADERS,
  FUNDING_REGIONS,
  FUNDING_TYPES,
  emptyFundingDraft,
  parseCsvRecords,
  slugifyTitle,
  type FundingOpportunity,
} from "@/lib/funding";
import { fetchFundingOpportunities } from "@/lib/funding-fetch";
import FunderLogo from "@/components/funding/FunderLogo";

type Draft = ReturnType<typeof emptyFundingDraft> & { id?: string };

export default function AdminFunding() {
  const [rows, setRows] = useState<FundingOpportunity[]>([]);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyFundingDraft());

  async function load() {
    const supabase = createClient();
    const loaded = await fetchFundingOpportunities(supabase, { order: "updated_at" });
    if (loaded.setupRequired) {
      setSetupRequired(true);
      return;
    }
    if (loaded.error) {
      setError(loaded.error);
      return;
    }
    setSetupRequired(false);
    setRows(loaded.rows);
  }

  useEffect(() => {
    void load();
  }, []);

  function edit(row: FundingOpportunity) {
    setDraft({ ...row });
    setMessage(null);
    setError(null);
  }

  function resetDraft() {
    setDraft(emptyFundingDraft());
  }

  function patch<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !prev.id && !prev.slug) {
        next.slug = slugifyTitle(String(value || ""));
      }
      return next;
    });
  }

  async function saveDraft(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const supabase = createClient();
      const payload = {
        ...draft,
        amount_min: draft.amount_min == null ? "" : String(draft.amount_min),
        amount_max: draft.amount_max == null ? "" : String(draft.amount_max),
        opens_on: draft.opens_on || "",
        closes_on: draft.closes_on || "",
        logo_url: draft.logo_url || "",
      };
      const { data, error: rpcError } = await supabase.rpc("admin_upsert_funding", { p_row: payload });
      if (rpcError) {
        if (isSetupGap(rpcError)) {
          throw new Error("Run funding-opportunities-setup.sql in the Supabase SQL Editor, then refresh.");
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not save that listing.");
      setMessage("Listing saved.");
      resetDraft();
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save that listing.");
    } finally {
      setBusy(false);
    }
  }

  async function archive(row: FundingOpportunity, archived: boolean) {
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("admin_archive_funding", {
        p_id: row.id,
        p_archived: archived,
      });
      if (rpcError) throw rpcError;
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not update archive status.");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update archive status.");
    } finally {
      setBusy(false);
    }
  }

  async function importCsv(file: File) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const text = await file.text();
      const records = parseCsvRecords(text);
      if (records.length === 0) throw new Error("That CSV has no data rows.");
      const supabase = createClient();
      let saved = 0;
      for (const record of records) {
        const payload: Record<string, string> = {};
        for (const header of FUNDING_CSV_HEADERS) {
          payload[header] = record[header] ?? "";
        }
        if (payload.archived === "1" || payload.archived.toLowerCase() === "true") payload.archived = "true";
        else payload.archived = "false";
        const { data, error: rpcError } = await supabase.rpc("admin_upsert_funding", { p_row: payload });
        if (rpcError) throw rpcError;
        const result = data as { success?: boolean; error?: string };
        if (!result?.success) throw new Error(result?.error || `Could not import ${payload.slug || "a row"}.`);
        saved += 1;
      }
      setMessage(`Imported ${saved} listings.`);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not import that CSV.");
    } finally {
      setBusy(false);
    }
  }

  function downloadTemplate() {
    const header = FUNDING_CSV_HEADERS.join(",");
    const blob = new Blob([`${header}\n`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "funding-opportunities-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <Banknote className="w-5 h-5 text-gold-600" />
        Funding Finder
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Add, edit, or archive Canadian funding listings. Amounts and dates must match a public funder
        page. Include a source URL.{" "}
        <Link href="/funding" className="text-gold-700 font-medium hover:underline">
          View public list
        </Link>
      </p>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run funding-opportunities-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : (
        <>
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          {message && <p className="text-emerald-700 text-sm mb-3">{message}</p>}

          <div className="flex flex-wrap gap-3 mb-6">
            <button
              type="button"
              onClick={downloadTemplate}
              className="text-sm font-semibold text-gold-800 hover:underline"
            >
              Download CSV template
            </button>
            <label className="text-sm font-semibold text-gold-800 hover:underline cursor-pointer">
              Import CSV
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void importCsv(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          <form onSubmit={saveDraft} className="grid sm:grid-cols-2 gap-3 mb-8">
            <Field label="Title" value={draft.title} onChange={(v) => patch("title", v)} required />
            <Field label="Slug" value={draft.slug} onChange={(v) => patch("slug", v)} required />
            <Field label="Funder" value={draft.funder} onChange={(v) => patch("funder", v)} required />
            <SelectField
              label="Type"
              value={draft.opportunity_type}
              onChange={(v) => patch("opportunity_type", v as Draft["opportunity_type"])}
              options={FUNDING_TYPES}
            />
            <SelectField
              label="Region"
              value={draft.region}
              onChange={(v) => patch("region", v as Draft["region"])}
              options={FUNDING_REGIONS}
            />
            <SelectField
              label="Career stage"
              value={draft.career_stage}
              onChange={(v) => patch("career_stage", v as Draft["career_stage"])}
              options={CAREER_STAGES}
            />
            <Field
              label="Amount min (CAD)"
              value={draft.amount_min == null ? "" : String(draft.amount_min)}
              onChange={(v) => patch("amount_min", v === "" ? null : Number(v))}
            />
            <Field
              label="Amount max (CAD)"
              value={draft.amount_max == null ? "" : String(draft.amount_max)}
              onChange={(v) => patch("amount_max", v === "" ? null : Number(v))}
            />
            <div className="sm:col-span-2">
              <Field
                label="Amount label"
                value={draft.amount_label}
                onChange={(v) => patch("amount_label", v)}
              />
            </div>
            <Field label="Opens on" type="date" value={draft.opens_on || ""} onChange={(v) => patch("opens_on", v || null)} />
            <Field label="Closes on" type="date" value={draft.closes_on || ""} onChange={(v) => patch("closes_on", v || null)} />
            <div className="sm:col-span-2">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Description</span>
                <textarea
                  value={draft.description}
                  onChange={(e) => patch("description", e.target.value)}
                  rows={4}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Eligibility</span>
                <textarea
                  value={draft.eligibility}
                  onChange={(e) => patch("eligibility", e.target.value)}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <Field label="Apply URL" value={draft.apply_url} onChange={(v) => patch("apply_url", v)} />
            <Field label="Source URL" value={draft.source_url} onChange={(v) => patch("source_url", v)} />
            <div className="sm:col-span-2 flex items-end gap-3">
              <div className="flex-1 min-w-0">
                <Field
                  label="Logo URL (optional)"
                  value={draft.logo_url || ""}
                  onChange={(v) => patch("logo_url", v || null)}
                />
              </div>
              <FunderLogo funder={draft.funder || "Funder"} logoUrl={draft.logo_url} size="md" />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={draft.archived}
                onChange={(e) => patch("archived", e.target.checked)}
              />
              Archived (hidden from the public list)
            </label>
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
              >
                {draft.id ? "Save listing" : "Add listing"}
              </button>
              {draft.id && (
                <button
                  type="button"
                  onClick={resetDraft}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
                >
                  New listing
                </button>
              )}
            </div>
          </form>

          {rows.length === 0 ? (
            <p className="text-slate-500 text-sm">No listings in the database yet.</p>
          ) : (
            <ul className="space-y-3">
              {rows.map((row) => (
                <li
                  key={row.id}
                  className="border border-slate-100 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <FunderLogo funder={row.funder} logoUrl={row.logo_url} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800">{row.title}</p>
                    <p className="text-sm text-slate-600">
                      {row.funder} · {row.region} · {row.opportunity_type}
                      {row.archived ? " · archived" : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => edit(row)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void archive(row, !row.archived)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
                    >
                      {row.archived ? "Unarchive" : "Archive"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
