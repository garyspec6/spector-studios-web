"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { canAccess } from "@/lib/membership-plans";
import UpgradePrompt from "@/components/membership/UpgradePrompt";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  KNOWN_WORKSHOPS,
  uniqueWorkshopNames,
  type WorkshopAttendanceRow,
} from "@/lib/workshop-attendance";
import WorkshopBadges from "@/components/WorkshopBadges";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp";
const MAX_BYTES = 10 * 1024 * 1024;

export default function WorkshopAttendance() {
  const { user, loading, isAdmin, membershipTier } = useAuth();
  const canClaim = canAccess("workshop_attendance", membershipTier, isAdmin);
  const [setupRequired, setSetupRequired] = useState(false);
  const [rows, setRows] = useState<WorkshopAttendanceRow[]>([]);
  const [workshopName, setWorkshopName] = useState<string>(KNOWN_WORKSHOPS[0]);
  const [customName, setCustomName] = useState("");
  const [workshopDay, setWorkshopDay] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load(userId: string) {
    const supabase = createClient();
    const { data, error: loadError } = await supabase
      .from("workshop_attendance")
      .select("id, profile_id, workshop_name, workshop_day, status, certificate_path, source, created_at")
      .eq("profile_id", userId)
      .order("workshop_day", { ascending: false });
    if (loadError) {
      if (isSetupGap(loadError)) {
        setSetupRequired(true);
        return;
      }
      setError(loadError.message);
      return;
    }
    setSetupRequired(false);
    setRows((data || []) as WorkshopAttendanceRow[]);
  }

  useEffect(() => {
    if (!user) return;
    void load(user.id);
  }, [user?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setMessage(null);

    const name = workshopName === "other" ? customName.trim() : workshopName;
    if (!name || !workshopDay) {
      setError("Choose a workshop and a date.");
      return;
    }
    if (file && file.size > MAX_BYTES) {
      setError("Certificates must be 10 MB or smaller.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      let certificatePath: string | null = null;
      if (file) {
        const ext = (file.name.split(".").pop() || "bin").toLowerCase();
        if (!["pdf", "jpg", "jpeg", "png", "webp"].includes(ext)) {
          throw new Error("Upload a PDF or image file.");
        }
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("workshop-certs").upload(path, file, {
          contentType: file.type || undefined,
          upsert: false,
        });
        if (uploadError) {
          if (isSetupGap(uploadError) || /bucket|not found/i.test(uploadError.message)) {
            throw new Error("Workshop attendance is setting up. Run workshop-attendance-setup.sql in the Supabase SQL Editor, then refresh.");
          }
          throw new Error(uploadError.message);
        }
        certificatePath = path;
      }

      const { data, error: rpcError } = await supabase.rpc("claim_workshop_attendance", {
        p_workshop_name: name,
        p_workshop_day: workshopDay,
        p_certificate_path: certificatePath,
      });
      if (rpcError) {
        if (isSetupGap(rpcError)) {
          throw new Error("Workshop attendance is setting up. Run workshop-attendance-setup.sql in the Supabase SQL Editor, then refresh.");
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not save your claim.");

      setCustomName("");
      setWorkshopDay("");
      setFile(null);
      setMessage("Claim submitted. An admin will confirm this day before it appears on your profile.");
      await load(user.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save your claim.");
    } finally {
      setSubmitting(false);
    }
  }

  const approvedNames = uniqueWorkshopNames(rows.filter((r) => r.status === "approved"));

  return (
    <section className="surface-card p-6 sm:p-8 mb-12" aria-labelledby="workshop-attendance-heading">
      <div className="flex items-start gap-3 mb-4">
        <CalendarCheck className="w-6 h-6 text-gold-600 shrink-0 mt-0.5" aria-hidden />
        <div>
          <h2 id="workshop-attendance-heading" className="text-xl sm:text-2xl font-semibold text-cloud-dusk">
            Your workshop attendance
          </h2>
          <p className="text-slate-600 text-sm mt-1 max-w-3xl">
            Claim each in-person workshop day you attended. An admin confirms it, then you get 20
            points for that day and a badge on your profile and the directory. One approved day
            counts toward film credit eligibility.
          </p>
        </div>
      </div>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run workshop-attendance-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : !user ? (
        <p className="text-slate-600 text-sm">
          <Link href="/login?next=/workshops" className="text-gold-800 font-semibold hover:underline">
            Log in
          </Link>{" "}
          to claim a workshop day you attended.
        </p>
      ) : !canClaim ? (
        <UpgradePrompt feature="workshop_attendance" compact />
      ) : (
        <>
          {approvedNames.length > 0 && (
            <div className="mb-5">
              <p className="text-sm font-medium text-slate-700">Approved workshops</p>
              <WorkshopBadges names={approvedNames} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="attWorkshop" className="block text-sm font-medium text-slate-700 mb-1">
                Workshop
              </label>
              <select
                id="attWorkshop"
                value={workshopName}
                onChange={(e) => setWorkshopName(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-gold-500"
              >
                {KNOWN_WORKSHOPS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                <option value="other">Other Spector Studios workshop</option>
              </select>
            </div>
            {workshopName === "other" && (
              <div>
                <label htmlFor="attCustom" className="block text-sm font-medium text-slate-700 mb-1">
                  Workshop name
                </label>
                <input
                  id="attCustom"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
            )}
            <div>
              <label htmlFor="attDay" className="block text-sm font-medium text-slate-700 mb-1">
                Date
              </label>
              <input
                id="attDay"
                type="date"
                value={workshopDay}
                onChange={(e) => setWorkshopDay(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="attCert" className="block text-sm font-medium text-slate-700 mb-1">
                Certificate (optional)
              </label>
              <input
                id="attCert"
                type="file"
                accept={ACCEPT}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gold-50 file:text-gold-700"
              />
              <p className="text-xs text-slate-500 mt-1">PDF or image, up to 10 MB.</p>
            </div>
            {error && <p className="sm:col-span-2 text-red-600 text-sm">{error}</p>}
            {message && <p className="sm:col-span-2 text-gold-800 text-sm">{message}</p>}
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Claim this day"}
              </button>
            </div>
          </form>

          {rows.length > 0 && (
            <ul className="mt-6 space-y-2 text-sm">
              {rows.map((row) => (
                <li
                  key={row.id}
                  className="flex justify-between gap-3 border-b border-slate-100 pb-2 last:border-0"
                >
                  <span className="text-slate-800">
                    {row.workshop_name}{" "}
                    <span className="text-slate-500">{row.workshop_day}</span>
                  </span>
                  <span className="text-gold-800 shrink-0 capitalize">{row.status}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
