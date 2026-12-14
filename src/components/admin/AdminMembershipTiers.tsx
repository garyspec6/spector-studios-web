"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CreditCard } from "lucide-react";
import { membershipLabel, type MembershipTier } from "@/lib/membership";
import { isMissingRelation } from "@/lib/supabase/missing";

interface MemberRow {
  id: string;
  email: string | null;
  full_name: string | null;
  membership_tier: string | null;
}

export default function AdminMembershipTiers() {
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState<MembershipTier>("creator");
  const [rows, setRows] = useState<MemberRow[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);

  async function load() {
    const supabase = createClient();
    const { data, error: loadError } = await supabase.rpc("admin_list_memberships");
    if (loadError) {
      if (isMissingRelation(loadError) || /could not find the function/i.test(loadError.message)) {
        setSetupRequired(true);
        return;
      }
      setError(loadError.message);
      return;
    }
    setSetupRequired(false);
    setRows((data || []) as MemberRow[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("admin_set_membership_tier", {
        p_email: email.trim(),
        p_tier: tier,
      });
      if (rpcError) throw rpcError;
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) {
        throw new Error(result?.error || "Could not update plan.");
      }
      setMessage(`Set ${email.trim()} to ${membershipLabel(tier)}.`);
      setEmail("");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update plan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <CreditCard className="w-5 h-5 text-gold-600" />
        Membership plans
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Creator Membership and Industry / Company unlock the hours tracker. Paying on the payment
        page sets the plan automatically. You can still set a plan by email here. Donations on the
        donate page are separate.
      </p>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run call-sheets-hours-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 sm:items-end mb-6">
            <div className="flex-1">
              <label htmlFor="memberEmail" className="block text-sm font-medium text-slate-700 mb-1">
                Member email
              </label>
              <input
                id="memberEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                placeholder="member@email.com"
              />
            </div>
            <div>
              <label htmlFor="memberTier" className="block text-sm font-medium text-slate-700 mb-1">
                Plan
              </label>
              <select
                id="memberTier"
                value={tier}
                onChange={(e) => setTier(e.target.value as MembershipTier)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-gold-500"
              >
                <option value="free">Free</option>
                <option value="creator">Creator Membership</option>
                <option value="industry">Industry / Company</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Set plan"}
            </button>
          </form>
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          {message && <p className="text-gold-800 text-sm mb-3">{message}</p>}
          {rows.length === 0 ? (
            <p className="text-slate-500 text-sm">No member profiles yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {rows.map((row) => (
                <li key={row.id} className="flex justify-between gap-3 border-b border-slate-100 pb-2 last:border-0">
                  <span className="text-slate-800">
                    {row.full_name || "No name"}{" "}
                    <span className="text-slate-500">{row.email}</span>
                  </span>
                  <span className="text-gold-800 shrink-0">{membershipLabel(row.membership_tier)}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
