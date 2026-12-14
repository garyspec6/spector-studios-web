"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { FileUp } from "lucide-react";
import type { MemberRole } from "@/types/database";
import { MEMBER_ROLE_OPTIONS, formatRoleLabel } from "@/lib/member-roles";
import { canLogHours, parseMembershipTier } from "@/lib/membership";
import { isMissingColumn, isMissingRelation } from "@/lib/supabase/missing";

interface VerifiedHourEntry {
  id: string;
  production_name: string | null;
  department: string | null;
  role: string | null;
  hours_worked: number;
  document_url: string | null;
  document_path: string | null;
  verified: boolean;
  created_at: string;
  worked_on: string | null;
}

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp";
const MAX_BYTES = 10 * 1024 * 1024;

export default function HoursPage() {
  const { user, loading, isAdmin } = useAuth();
  const [setupRequired, setSetupRequired] = useState(false);
  const [paid, setPaid] = useState(false);
  const [accessKnown, setAccessKnown] = useState(false);
  const [entries, setEntries] = useState<VerifiedHourEntry[]>([]);
  const [workedOn, setWorkedOn] = useState("");
  const [productionName, setProductionName] = useState("");
  const [role, setRole] = useState<MemberRole | "">("");
  const [hoursWorked, setHoursWorked] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEntries = useCallback(async (userId: string) => {
    const supabase = createClient();
    const { data, error: loadError } = await supabase
      .from("verified_hours")
      .select("*")
      .eq("profile_id", userId)
      .order("created_at", { ascending: false });
    if (loadError) {
      if (isMissingRelation(loadError)) {
        setSetupRequired(true);
        return;
      }
      throw loadError;
    }
    setEntries((data || []) as VerifiedHourEntry[]);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setAccessKnown(true);
      return;
    }

    let cancelled = false;
    async function load() {
      try {
        const supabase = createClient();
        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("is_admin, membership_tier")
          .eq("id", user!.id)
          .maybeSingle();

        if (profileError && isMissingColumn(profileError)) {
          const fallback = await supabase.from("profiles").select("is_admin").eq("id", user!.id).maybeSingle();
          if (!cancelled) {
            setPaid(!!fallback.data?.is_admin || isAdmin);
            setAccessKnown(true);
          }
        } else if (profileError && isMissingRelation(profileError)) {
          if (!cancelled) {
            setSetupRequired(true);
            setAccessKnown(true);
          }
          return;
        } else if (!cancelled) {
          const tier = parseMembershipTier(data?.membership_tier);
          setPaid(canLogHours(tier, !!(data?.is_admin || isAdmin)));
          setAccessKnown(true);
        }

        await loadEntries(user!.id);
      } catch (err) {
        if (!cancelled && isMissingRelation(err)) setSetupRequired(true);
        if (!cancelled) setAccessKnown(true);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [user?.id, loading, isAdmin, loadEntries, user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);

    if (!workedOn || !productionName.trim() || !role || !hoursWorked) {
      setError("Fill in the date, production, role, and hours.");
      return;
    }

    const hours = parseFloat(hoursWorked);
    if (!Number.isFinite(hours) || hours <= 0) {
      setError("Enter hours greater than zero.");
      return;
    }

    if (file && file.size > MAX_BYTES) {
      setError("Call sheets must be 10 MB or smaller.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      let documentPath: string | null = null;
      if (file) {
        const ext = (file.name.split(".").pop() || "bin").toLowerCase();
        if (!["pdf", "jpg", "jpeg", "png", "webp"].includes(ext)) {
          throw new Error("Upload a PDF or image file.");
        }
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("call-sheets").upload(path, file, {
          contentType: file.type || undefined,
          upsert: false,
        });
        if (uploadError) {
          if (isMissingRelation(uploadError) || /bucket|not found/i.test(uploadError.message)) {
            throw new Error("Hours tracking is setting up. Run call-sheets-hours-setup.sql in the Supabase SQL Editor, then refresh.");
          }
          throw new Error(uploadError.message);
        }
        documentPath = path;
      }

      const { error: insertError } = await supabase.from("verified_hours").insert({
        profile_id: user.id,
        production_name: productionName.trim(),
        department: formatRoleLabel(role),
        role,
        hours_worked: hours,
        worked_on: workedOn,
        document_path: documentPath,
      });
      if (insertError) {
        if (isMissingRelation(insertError) || isMissingColumn(insertError)) {
          throw new Error("Hours tracking is setting up. Run call-sheets-hours-setup.sql in the Supabase SQL Editor, then refresh.");
        }
        if (/row-level security|permission|42501/i.test(insertError.message)) {
          throw new Error("This tracker is included with Creator Membership. Ask an admin to set your plan, or see payment tiers.");
        }
        throw insertError;
      }

      setWorkedOn("");
      setProductionName("");
      setRole("");
      setHoursWorked("");
      setFile(null);
      await loadEntries(user.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save hours.");
    } finally {
      setSubmitting(false);
    }
  }

  async function openDocument(entry: VerifiedHourEntry) {
    try {
      const supabase = createClient();
      if (entry.document_path) {
        const { data, error: signError } = await supabase.storage
          .from("call-sheets")
          .createSignedUrl(entry.document_path, 120);
        if (signError || !data?.signedUrl) throw signError || new Error("Could not open file.");
        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
        return;
      }
      if (entry.document_url) {
        window.open(entry.document_url, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Could not open that call sheet.");
    }
  }

  const verifiedHours = entries.filter((e) => e.verified).reduce((sum, e) => sum + Number(e.hours_worked), 0);
  const pendingHours = entries.filter((e) => !e.verified).reduce((sum, e) => sum + Number(e.hours_worked), 0);

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 flex items-center gap-2">
          <FileUp className="w-8 h-8" />
          Call sheets & hours
        </h1>
        <p className="text-slate-600 mb-8">
          Upload a signed call sheet and log the hours you worked on that day. Call sheets can be
          from any set. An admin verifies each upload before the hours count on your profile. Use
          this for union applications such as ACTRA and IATSE.
        </p>

        {loading ? (
          <p className="text-slate-500">Loading...</p>
        ) : !user ? (
          <div className="surface-card p-6 sm:p-8">
            <p className="text-cloud-dusk font-semibold">Log in to upload call sheets</p>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">
              Create an account or sign in to upload call sheets and track hours. Creator Membership
              unlocks this tracker.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold hover:from-gold-600 hover:to-gold-700"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex px-5 py-2.5 rounded-lg border border-gold-300 bg-white text-gold-800 text-sm font-semibold hover:bg-gold-50"
              >
                Sign up
              </Link>
            </div>
          </div>
        ) : setupRequired ? (
          <div className="surface-card p-6 sm:p-8">
            <p className="text-cloud-dusk font-semibold">Setting up</p>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">
              Hours tracking is setting up. Run call-sheets-hours-setup.sql in the Supabase SQL Editor,
              then refresh this page.
            </p>
          </div>
        ) : !accessKnown ? (
          <p className="text-slate-500">Loading your hours...</p>
        ) : !paid ? (
          <div className="surface-card p-6 sm:p-8">
            <p className="text-cloud-dusk font-semibold">Creator Membership</p>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">
              Uploading call sheets and tracking hours is a paid Creator Membership feature (Tier 2).
              Industry / Company (Tier 3) includes it as well. Stripe memberships are not connected
              yet, so an admin can set your plan by hand until checkout is live.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/payment"
                className="inline-flex px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold hover:from-gold-600 hover:to-gold-700"
              >
                View payment tiers
              </Link>
              <Link
                href="/donate"
                className="inline-flex px-5 py-2.5 rounded-lg border border-gold-300 bg-white text-gold-800 text-sm font-semibold hover:bg-gold-50"
              >
                Donate
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
              <h2 className="font-semibold text-slate-800 mb-3">Summary</h2>
              <p className="text-2xl font-bold text-gold-600">{verifiedHours.toFixed(1)} hours verified</p>
              <p className="text-slate-600 text-sm mt-1">{pendingHours.toFixed(1)} hours pending review</p>
              <p className="text-slate-500 text-xs mt-3">
                Pending entries stay off your public profile until an admin confirms a signed call sheet.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
              <h2 className="font-semibold text-slate-800 mb-4">Upload a call sheet</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="workedOn" className="block text-sm font-medium text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    id="workedOn"
                    type="date"
                    value={workedOn}
                    onChange={(e) => setWorkedOn(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  />
                </div>
                <div>
                  <label htmlFor="productionName" className="block text-sm font-medium text-slate-700 mb-1">
                    Production
                  </label>
                  <input
                    id="productionName"
                    type="text"
                    value={productionName}
                    onChange={(e) => setProductionName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                    placeholder="Production or project name"
                  />
                </div>
                <div>
                  <label htmlFor="hoursRole" className="block text-sm font-medium text-slate-700 mb-1">
                    Role
                  </label>
                  <select
                    id="hoursRole"
                    value={role}
                    required
                    onChange={(e) => setRole(e.target.value as MemberRole)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 bg-white"
                  >
                    <option value="">Select a role</option>
                    {MEMBER_ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="hoursWorked" className="block text-sm font-medium text-slate-700 mb-1">
                    Hours
                  </label>
                  <input
                    id="hoursWorked"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={hoursWorked}
                    onChange={(e) => setHoursWorked(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                    placeholder="e.g. 12"
                  />
                </div>
                <div>
                  <label htmlFor="callSheet" className="block text-sm font-medium text-slate-700 mb-1">
                    Call sheet (PDF or image)
                  </label>
                  <input
                    id="callSheet"
                    type="file"
                    accept={ACCEPT}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gold-50 file:text-gold-700"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Signed call sheet or deal memo. PDF, JPG, or PNG, up to 10 MB.
                  </p>
                </div>
              </div>
              {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="mt-4 px-6 py-2 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
              >
                {submitting ? "Saving..." : "Save call sheet"}
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-semibold text-slate-800 mb-4">Your entries</h2>
              {entries.length === 0 ? (
                <p className="text-slate-500">No hours logged yet. Add your first entry above.</p>
              ) : (
                <ul className="space-y-3">
                  {entries.map((e) => (
                    <li
                      key={e.id}
                      className="flex justify-between items-center gap-3 py-2 border-b border-slate-100 last:border-0"
                    >
                      <div>
                        <p className="font-medium text-slate-800">{e.production_name || "Untitled"}</p>
                        <p className="text-sm text-slate-600">
                          {e.worked_on ? `${e.worked_on} · ` : ""}
                          {e.role ? formatRoleLabel(e.role) : e.department || "Role not listed"} · {e.hours_worked}h
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {(e.document_path || e.document_url) && (
                          <button
                            type="button"
                            onClick={() => void openDocument(e)}
                            className="text-gold-600 hover:text-gold-700"
                            title="View call sheet"
                          >
                            <FileUp className="w-4 h-4" />
                          </button>
                        )}
                        {e.verified ? (
                          <span className="text-xs px-2 py-0.5 rounded bg-gold-100 text-gold-800">Verified</span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">Pending</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
