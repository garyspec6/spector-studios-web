"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CalendarCheck, FileUp } from "lucide-react";
import { isSetupGap } from "@/lib/supabase/missing";
import { KNOWN_WORKSHOPS } from "@/lib/workshop-attendance";

interface PendingClaim {
  id: string;
  profile_id: string;
  workshop_name: string;
  workshop_day: string;
  certificate_path: string | null;
  source: string;
  created_at: string;
  full_name: string | null;
  email: string | null;
}

export default function AdminWorkshopAttendance() {
  const [claims, setClaims] = useState<PendingClaim[]>([]);
  const [email, setEmail] = useState("");
  const [workshopName, setWorkshopName] = useState<string>(KNOWN_WORKSHOPS[0]);
  const [customName, setCustomName] = useState("");
  const [workshopDay, setWorkshopDay] = useState("");
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const { data, error: loadError } = await supabase.rpc("get_pending_workshop_attendance");
    if (loadError) {
      if (isSetupGap(loadError)) {
        setSetupRequired(true);
        return;
      }
      setError(loadError.message);
      return;
    }
    setSetupRequired(false);
    setClaims((data || []) as PendingClaim[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(id: string, status: "approved" | "rejected") {
    setBusy(`${status}-${id}`);
    setError(null);
    setMessage(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("admin_set_workshop_attendance_status", {
        p_id: id,
        p_status: status,
      });
      if (rpcError) throw rpcError;
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not update that claim.");
      setClaims((rows) => rows.filter((row) => row.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update that claim.");
    } finally {
      setBusy(null);
    }
  }

  async function checkIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const name = workshopName === "other" ? customName.trim() : workshopName;
    if (!email.trim() || !name || !workshopDay) {
      setError("Email, workshop, and date are required.");
      return;
    }
    setBusy("checkin");
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("admin_check_in_workshop", {
        p_email: email.trim(),
        p_workshop_name: name,
        p_workshop_day: workshopDay,
      });
      if (rpcError) {
        if (isSetupGap(rpcError)) {
          throw new Error("Workshop attendance is setting up. Run workshop-attendance-setup.sql in the Supabase SQL Editor.");
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string; points_added?: boolean };
      if (!result?.success) throw new Error(result?.error || "Could not check in that member.");
      setMessage(
        result.points_added
          ? `Checked in ${email.trim()} for ${name}. 20 points added.`
          : `Checked in ${email.trim()} for ${name}. Points for this day were already counted.`
      );
      setEmail("");
      setCustomName("");
      setWorkshopDay("");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not check in that member.");
    } finally {
      setBusy(null);
    }
  }

  async function openCert(path: string) {
    const supabase = createClient();
    const { data } = await supabase.storage.from("workshop-certs").createSignedUrl(path, 120);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <CalendarCheck className="w-5 h-5 text-gold-600" />
        Workshop attendance
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Approve member claims or check someone in directly. Each approved day is 20 points, once per
        member per workshop day.
      </p>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run workshop-attendance-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : (
        <>
          <form onSubmit={checkIn} className="grid sm:grid-cols-2 gap-3 mb-6">
            <div className="sm:col-span-2">
              <label htmlFor="ciEmail" className="block text-sm font-medium text-slate-700 mb-1">
                Member email
              </label>
              <input
                id="ciEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <div>
              <label htmlFor="ciWorkshop" className="block text-sm font-medium text-slate-700 mb-1">
                Workshop
              </label>
              <select
                id="ciWorkshop"
                value={workshopName}
                onChange={(e) => setWorkshopName(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-gold-500"
              >
                {KNOWN_WORKSHOPS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                <option value="other">Other</option>
              </select>
            </div>
            {workshopName === "other" && (
              <div>
                <label htmlFor="ciCustom" className="block text-sm font-medium text-slate-700 mb-1">
                  Workshop name
                </label>
                <input
                  id="ciCustom"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
            )}
            <div>
              <label htmlFor="ciDay" className="block text-sm font-medium text-slate-700 mb-1">
                Date
              </label>
              <input
                id="ciDay"
                type="date"
                value={workshopDay}
                onChange={(e) => setWorkshopDay(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={busy === "checkin"}
                className="px-4 py-2 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
              >
                {busy === "checkin" ? "Saving..." : "Check in"}
              </button>
            </div>
          </form>

          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          {message && <p className="text-gold-800 text-sm mb-3">{message}</p>}

          <h3 className="font-semibold text-slate-800 mb-3">Pending claims</h3>
          {claims.length === 0 ? (
            <p className="text-slate-500 text-sm">No pending workshop claims.</p>
          ) : (
            <ul className="space-y-3">
              {claims.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 py-3 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="font-medium">{row.full_name || "No name"}</p>
                    <p className="text-sm text-slate-600">{row.email}</p>
                    <p className="text-sm text-slate-600">
                      {row.workshop_name} · {row.workshop_day}
                    </p>
                    {row.certificate_path && (
                      <button
                        type="button"
                        onClick={() => void openCert(row.certificate_path!)}
                        className="text-xs text-gold-600 hover:text-gold-700 flex items-center gap-1 mt-1"
                      >
                        <FileUp className="w-3 h-3" />
                        View certificate
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void setStatus(row.id, "approved")}
                      disabled={!!busy}
                      className="px-4 py-2 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
                    >
                      {busy === `approved-${row.id}` ? "..." : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void setStatus(row.id, "rejected")}
                      disabled={!!busy}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-60"
                    >
                      {busy === `rejected-${row.id}` ? "..." : "Reject"}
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
