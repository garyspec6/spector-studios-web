"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { isSetupGap } from "@/lib/supabase/missing";
import { canAccess } from "@/lib/membership-plans";
import UpgradePrompt from "@/components/membership/UpgradePrompt";
import {
  FUNDING_SELECT,
  mapFundingRow,
  sortOpportunities,
  type FundingOpportunity,
} from "@/lib/funding";
import FundingCard from "@/components/funding/FundingCard";

export default function FundingSavedList() {
  const { user, loading, isAdmin, membershipTier } = useAuth();
  const canSave = canAccess("save_funding", membershipTier, isAdmin);
  const [rows, setRows] = useState<FundingOpportunity[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);

  async function load() {
    if (!user) return;
    const supabase = createClient();
    const saved = await supabase.from("funding_saves").select("opportunity_id").eq("profile_id", user.id);
    if (saved.error) {
      if (isSetupGap(saved.error)) {
        setSetupRequired(true);
        return;
      }
      setError(saved.error.message);
      return;
    }
    const ids = (saved.data || []).map((s: { opportunity_id: string }) => s.opportunity_id);
    if (ids.length === 0) {
      setRows([]);
      return;
    }
    const res = await supabase.from("funding_opportunities").select(FUNDING_SELECT).in("id", ids);
    if (res.error) {
      if (isSetupGap(res.error)) {
        setSetupRequired(true);
        return;
      }
      setError(res.error.message);
      return;
    }
    setSetupRequired(false);
    setRows(sortOpportunities((res.data || []).map((r) => mapFundingRow(r as Record<string, unknown>)), "deadline"));
  }

  useEffect(() => {
    if (user && canSave) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, canSave]);

  async function toggleSave(row: FundingOpportunity) {
    if (!user) return;
    setBusyId(row.id);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("unsave_funding_opportunity", { p_id: row.id });
      if (rpcError) throw rpcError;
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not update saved listings.");
      setRows((list) => list.filter((item) => item.id !== row.id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update saved listings.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="text-slate-500 text-sm">Loading...</p>;

  if (!user) {
    return (
      <p className="text-slate-600 text-sm">
        <Link href="/login?next=/funding/saved" className="text-gold-800 font-semibold hover:underline">
          Log in
        </Link>{" "}
        with Creator Membership to save listings.
      </p>
    );
  }

  if (!canSave) return <UpgradePrompt feature="save_funding" />;

  if (setupRequired) {
    return (
      <p className="text-slate-600 text-sm">
        Setting up. Run funding-opportunities-setup.sql in the Supabase SQL Editor, then refresh.
      </p>
    );
  }

  return (
    <section className="space-y-4">
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {rows.length === 0 ? (
        <p className="text-slate-500 text-sm">
          No saved listings yet.{" "}
          <Link href="/funding" className="text-gold-800 font-semibold hover:underline">
            Browse the Funding Finder
          </Link>
        </p>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li key={row.id}>
              <FundingCard
                row={row}
                saved
                showCountdown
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
