"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { isSetupGap } from "@/lib/supabase/missing";
import { canAccess } from "@/lib/membership-plans";
import { FUNDING_SEED } from "@/lib/funding-seed";
import {
  CAREER_STAGES,
  FUNDING_REGIONS,
  FUNDING_STATUSES,
  FUNDING_TYPES,
  VERIFY_NOTE,
  computeStatus,
  deadlineCountdown,
  formatDate,
  labelFor,
  type FundingOpportunity,
} from "@/lib/funding";
import { fetchFundingOpportunities } from "@/lib/funding-fetch";
import FundingSaveButton from "@/components/funding/FundingSaveButton";
import FunderLogo from "@/components/funding/FunderLogo";

export default function FundingDetailView({ slug }: { slug: string }) {
  const { user, isAdmin, membershipTier } = useAuth();
  const canSave = canAccess("save_funding", membershipTier, isAdmin);
  const [row, setRow] = useState<FundingOpportunity | null>(
    FUNDING_SEED.find((item) => item.slug === slug) || null
  );
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const loaded = await fetchFundingOpportunities(supabase, { slug });
      if (loaded.setupRequired) {
        setSetupRequired(true);
        const seed = FUNDING_SEED.find((item) => item.slug === slug) || null;
        setRow(seed);
        setNotFound(!seed);
        return;
      }
      if (loaded.error) {
        setError(loaded.error);
        return;
      }
      const mapped = loaded.rows[0] || FUNDING_SEED.find((item) => item.slug === slug) || null;
      if (!mapped) {
        setNotFound(true);
        setRow(null);
        return;
      }
      if (mapped.archived && !isAdmin) {
        setNotFound(true);
        setRow(null);
        return;
      }
      setRow(mapped);
      if (user && canSave) {
        const savedRes = await supabase
          .from("funding_saves")
          .select("opportunity_id")
          .eq("profile_id", user.id)
          .eq("opportunity_id", mapped.id)
          .maybeSingle();
        setSaved(Boolean(savedRes.data));
      }
    }
    void load();
  }, [slug, user?.id, canSave, isAdmin]);

  async function toggleSave() {
    if (!user || !canSave || !row) return;
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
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
      setSaved(!saved);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update saved listings.");
    } finally {
      setBusy(false);
    }
  }

  if (notFound) {
    return (
      <p className="text-slate-600">
        That listing is not available.{" "}
        <Link href="/funding" className="text-gold-800 font-semibold hover:underline">
          Back to Funding Finder
        </Link>
      </p>
    );
  }

  if (!row) {
    return <p className="text-slate-500 text-sm">Loading...</p>;
  }

  const status = computeStatus(row);
  const countdown = canSave ? deadlineCountdown(row.closes_on) : null;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      {setupRequired && (
        <p className="text-slate-600 text-sm rounded-lg border border-gold-200 bg-gold-50 px-4 py-3">
          This listing is from the first public batch. Run funding-opportunities-setup.sql to enable
          saves and admin edits.
        </p>
      )}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex items-start gap-4">
        <FunderLogo funder={row.funder} logoUrl={row.logo_url} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-wide font-bold text-gold-800">
            {labelFor(FUNDING_STATUSES, status)}
          </p>
          <h1 className="gold-3d-solid text-3xl font-bold mt-1">{row.title}</h1>
          <p className="text-slate-600 mt-2">
            {row.funder} · {labelFor(FUNDING_REGIONS, row.region)} · {labelFor(FUNDING_TYPES, row.opportunity_type)}
          </p>
        </div>
      </div>
      {countdown && <p className="font-semibold text-gold-800">{countdown}</p>}
      <dl className="grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="font-medium text-slate-700">Amount</dt>
          <dd className="text-slate-600 mt-1">{row.amount_label}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-700">Eligibility</dt>
          <dd className="text-slate-600 mt-1">{labelFor(CAREER_STAGES, row.career_stage)}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-700">Opens</dt>
          <dd className="text-slate-600 mt-1">{formatDate(row.opens_on)}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-700">Closes</dt>
          <dd className="text-slate-600 mt-1">{formatDate(row.closes_on)}</dd>
        </div>
      </dl>
      <section>
        <h2 className="font-semibold text-slate-800">Description</h2>
        <p className="text-slate-600 text-sm mt-2 leading-relaxed whitespace-pre-wrap">{row.description}</p>
      </section>
      <section>
        <h2 className="font-semibold text-slate-800">Eligibility</h2>
        <p className="text-slate-600 text-sm mt-2 leading-relaxed whitespace-pre-wrap">{row.eligibility}</p>
      </section>
      <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
        {VERIFY_NOTE}
      </p>
      <div className="flex flex-wrap gap-3">
        {row.apply_url && (
          <a
            href={row.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold hover:from-gold-600 hover:to-gold-700"
          >
            Apply on funder site <ExternalLink className="w-4 h-4" />
          </a>
        )}
        {row.source_url && (
          <a
            href={row.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-gold-300 bg-white text-gold-800 text-sm font-semibold hover:bg-gold-50"
          >
            Source <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
      <FundingSaveButton saved={saved} busy={busy} onToggle={() => void toggleSave()} />
      <p className="text-sm">
        <Link href="/funding" className="text-gold-800 font-semibold hover:underline">
          Back to Funding Finder
        </Link>
      </p>
    </article>
  );
}
