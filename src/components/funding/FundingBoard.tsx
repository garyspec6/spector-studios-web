"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { isSetupGap } from "@/lib/supabase/missing";
import { canAccess } from "@/lib/membership-plans";
import { FUNDING_SEED } from "@/lib/funding-seed";
import {
  AMOUNT_BUCKETS,
  CAREER_STAGES,
  FUNDING_REGIONS,
  FUNDING_SELECT,
  FUNDING_STATUSES,
  FUNDING_TYPES,
  VERIFY_NOTE,
  amountMatches,
  computeStatus,
  mapFundingRow,
  sortOpportunities,
  type FundingOpportunity,
  type FundingStatus,
} from "@/lib/funding";
import FundingCard from "@/components/funding/FundingCard";

type SortKey = "deadline" | "opening" | "amount" | "title";

export default function FundingBoard() {
  const { user, isAdmin, membershipTier } = useAuth();
  const canSave = canAccess("save_funding", membershipTier, isAdmin);
  const [rows, setRows] = useState<FundingOpportunity[]>(FUNDING_SEED);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [setupRequired, setSetupRequired] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [amount, setAmount] = useState<(typeof AMOUNT_BUCKETS)[number]["value"]>("any");
  const [opensAfter, setOpensAfter] = useState("");
  const [closesBefore, setClosesBefore] = useState("");
  const [region, setRegion] = useState("all");
  const [funder, setFunder] = useState("all");
  const [type, setType] = useState("all");
  const [stage, setStage] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("deadline");

  async function load(userId?: string) {
    const supabase = createClient();
    const res = await supabase
      .from("funding_opportunities")
      .select(FUNDING_SELECT)
      .eq("archived", false)
      .order("closes_on", { ascending: true, nullsFirst: false });
    if (res.error) {
      if (isSetupGap(res.error)) {
        setSetupRequired(true);
        setRows(FUNDING_SEED);
        return;
      }
      setError(res.error.message);
      return;
    }
    setSetupRequired(false);
    const data = (res.data || []) as Record<string, unknown>[];
    setRows(data.map(mapFundingRow));
    if (userId && canSave) {
      const saved = await supabase.from("funding_saves").select("opportunity_id").eq("profile_id", userId);
      if (!saved.error) {
        setSavedIds(new Set((saved.data || []).map((s: { opportunity_id: string }) => s.opportunity_id)));
      }
    } else {
      setSavedIds(new Set());
    }
  }

  useEffect(() => {
    void load(user?.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, canSave]);

  const funders = useMemo(() => {
    return Array.from(new Set(rows.map((r) => r.funder))).sort((a, b) => a.localeCompare(b));
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const next = rows.filter((row) => {
      if (q) {
        const hay = `${row.title} ${row.funder} ${row.description} ${row.eligibility} ${row.amount_label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (!amountMatches(row, amount)) return false;
      if (opensAfter && (row.opens_on || "0000") < opensAfter) return false;
      if (closesBefore && (row.closes_on || "9999") > closesBefore) return false;
      if (region !== "all" && row.region !== region) return false;
      if (funder !== "all" && row.funder !== funder) return false;
      if (type !== "all" && row.opportunity_type !== type) return false;
      if (stage !== "all" && row.career_stage !== stage && row.career_stage !== "all") return false;
      if (status !== "all" && computeStatus(row) !== (status as FundingStatus)) return false;
      return true;
    });
    return sortOpportunities(next, sort);
  }, [rows, query, amount, opensAfter, closesBefore, region, funder, type, stage, status, sort]);

  async function toggleSave(row: FundingOpportunity) {
    if (!user || !canSave) return;
    setBusyId(row.id);
    setError(null);
    try {
      const supabase = createClient();
      const saved = savedIds.has(row.id);
      const { data, error: rpcError } = await supabase.rpc(
        saved ? "unsave_funding_opportunity" : "save_funding_opportunity",
        { p_id: row.id }
      );
      if (rpcError) {
        if (isSetupGap(rpcError)) {
          throw new Error("Saving needs funding-opportunities-setup.sql in the Supabase SQL Editor.");
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not update saved listings.");
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (saved) next.delete(row.id);
        else next.add(row.id);
        return next;
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update saved listings.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-6">
      {setupRequired && (
        <p className="text-slate-600 text-sm rounded-lg border border-gold-200 bg-gold-50 px-4 py-3">
          Listings below are a first public batch. Run funding-opportunities-setup.sql in the Supabase
          SQL Editor to enable saves, admin edits, and live updates.
        </p>
      )}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{filtered.length} listings</p>
        {canSave && (
          <Link href="/funding/saved" className="text-sm font-semibold text-gold-800 hover:underline">
            Saved listings
          </Link>
        )}
      </div>

      <form className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <label className="block text-sm sm:col-span-2 lg:col-span-3">
          <span className="font-medium text-slate-700">Search</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            placeholder="Keyword, funder, or program"
          />
        </label>
        <Select
          label="Amount"
          value={amount}
          onChange={(v) => setAmount(v as typeof amount)}
          options={AMOUNT_BUCKETS.map((b) => ({ value: b.value, label: b.label }))}
        />
        <label className="block text-sm">
          <span className="font-medium text-slate-700">Opens on or after</span>
          <input
            type="date"
            value={opensAfter}
            onChange={(e) => setOpensAfter(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-slate-700">Closes on or before</span>
          <input
            type="date"
            value={closesBefore}
            onChange={(e) => setClosesBefore(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>
        <Select
          label="Region"
          value={region}
          onChange={setRegion}
          options={[{ value: "all", label: "All regions" }, ...FUNDING_REGIONS]}
        />
        <Select
          label="Funder"
          value={funder}
          onChange={setFunder}
          options={[{ value: "all", label: "All funders" }, ...funders.map((f) => ({ value: f, label: f }))]}
        />
        <Select
          label="Type"
          value={type}
          onChange={setType}
          options={[{ value: "all", label: "All types" }, ...FUNDING_TYPES]}
        />
        <Select
          label="Eligibility"
          value={stage}
          onChange={setStage}
          options={[{ value: "all", label: "All stages" }, ...CAREER_STAGES.filter((s) => s.value !== "all")]}
        />
        <Select
          label="Status"
          value={status}
          onChange={setStatus}
          options={[{ value: "all", label: "All statuses" }, ...FUNDING_STATUSES]}
        />
        <Select
          label="Sort"
          value={sort}
          onChange={(v) => setSort(v as SortKey)}
          options={[
            { value: "deadline", label: "Deadline" },
            { value: "opening", label: "Opening date" },
            { value: "amount", label: "Amount" },
            { value: "title", label: "Title" },
          ]}
        />
      </form>

      <p className="text-xs text-slate-500">{VERIFY_NOTE}</p>

      {filtered.length === 0 ? (
        <p className="text-slate-500 text-sm">No listings match those filters.</p>
      ) : (
        <ul className="space-y-4">
          {filtered.map((row) => (
            <li key={row.id}>
              <FundingCard
                row={row}
                saved={savedIds.has(row.id)}
                showCountdown={canSave}
                saveBusy={busyId === row.id}
                onToggleSave={() => void toggleSave(row)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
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
