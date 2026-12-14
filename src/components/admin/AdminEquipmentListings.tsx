"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Camera } from "lucide-react";
import { isSetupGap } from "@/lib/supabase/missing";
import { equipmentPhotoUrl } from "@/lib/equipment-listings";

interface PendingListing {
  id: string;
  title: string;
  category: string;
  description: string;
  daily_price: number;
  city: string;
  contact_method: string;
  photo_path: string | null;
  waiver_name: string;
  waiver_signed_at: string;
  created_at: string;
  full_name: string | null;
  email: string | null;
}

export default function AdminEquipmentListings() {
  const [rows, setRows] = useState<PendingListing[]>([]);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const { data, error: loadError } = await supabase.rpc("get_pending_member_equipment");
    if (loadError) {
      if (isSetupGap(loadError)) {
        setSetupRequired(true);
        return;
      }
      setError(loadError.message);
      return;
    }
    setSetupRequired(false);
    setRows((data || []) as PendingListing[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(id: string, status: "approved" | "rejected") {
    setBusy(`${status}-${id}`);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("admin_set_member_equipment_status", {
        p_id: id,
        p_status: status,
      });
      if (rpcError) throw rpcError;
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not update that listing.");
      setRows((list) => list.filter((row) => row.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update that listing.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <Camera className="w-5 h-5 text-gold-600" />
        Member equipment listings
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Approve gear listed by members. Check that the waiver was signed. Spector Studios is not
        liable for rentals between members.
      </p>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run equipment-rentals-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500 text-sm">No pending equipment listings.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li
              key={row.id}
              className="border border-slate-100 rounded-lg p-4 flex flex-col sm:flex-row gap-4"
            >
              {row.photo_path && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={equipmentPhotoUrl(row.photo_path) || ""}
                  alt=""
                  className="w-full sm:w-40 h-28 object-cover rounded-lg shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-800">{row.title}</p>
                <p className="text-sm text-slate-600">
                  {row.category} · {row.city} · CAD {Number(row.daily_price).toFixed(2)} per day
                </p>
                <p className="text-sm text-slate-600 mt-1">{row.description}</p>
                <p className="text-xs text-slate-500 mt-2">
                  {row.full_name || "No name"} · {row.email} · Contact: {row.contact_method}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Signed as {row.waiver_name} on {new Date(row.waiver_signed_at).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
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
    </section>
  );
}
