"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Building2 } from "lucide-react";
import { isSetupGap } from "@/lib/supabase/missing";

interface PendingIndustry {
  id: string;
  kind: string;
  name: string;
  detail: string | null;
  city: string | null;
  website_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  is_hiring: boolean;
  created_at: string;
  full_name: string | null;
  email: string | null;
}

export default function AdminIndustryListings() {
  const [rows, setRows] = useState<PendingIndustry[]>([]);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const { data, error: loadError } = await supabase.rpc("get_pending_member_vendor_listings");
    if (loadError) {
      if (isSetupGap(loadError)) {
        setSetupRequired(true);
        return;
      }
      setError(loadError.message);
      return;
    }
    setSetupRequired(false);
    setRows((data || []) as PendingIndustry[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(id: string, status: "approved" | "rejected") {
    setBusy(`${id}-${status}`);
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("admin_set_member_vendor_listing_status", {
      p_id: id,
      p_status: status,
    });
    setBusy(null);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    const result = data as { success?: boolean; error?: string };
    if (!result?.success) {
      setError(result?.error || "Could not update listing.");
      return;
    }
    setRows((prev) => prev.filter((row) => row.id !== id));
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Building2 className="w-5 h-5 text-gold-600" />
        Vendor and company listings
      </h2>
      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Run tier-access-setup.sql in the Supabase SQL Editor to review Industry listings here.
        </p>
      ) : error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500 text-sm">No pending listings.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li key={row.id} className="border-b border-slate-100 pb-4 last:border-0">
              <p className="font-medium text-slate-800">
                {row.name}{" "}
                <span className="text-xs uppercase tracking-wide text-gold-800">{row.kind}</span>
              </p>
              <p className="text-sm text-slate-600">
                {row.detail || "No detail"} {row.city ? `· ${row.city}` : ""}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {row.full_name || "Unnamed"} {row.email ? `· ${row.email}` : ""}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => void setStatus(row.id, "approved")}
                  className="px-3 py-1.5 rounded-lg bg-gold-500 text-white text-sm font-medium hover:bg-gold-600 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => void setStatus(row.id, "rejected")}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
