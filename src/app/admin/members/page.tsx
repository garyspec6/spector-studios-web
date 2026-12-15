"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { isSetupGap } from "@/lib/supabase/missing";
import { formatRoleLabel } from "@/lib/member-roles";
import { membershipLabel } from "@/lib/membership-plans";
import type { AdminMemberRecord } from "@/lib/admin-members";
import { accountStatusLabel, parseAccountStatus } from "@/lib/account-status";

export default function AdminMembersPage() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<AdminMemberRecord[]>([]);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login?next=/admin/members");
    if (!loading && user && !isAdmin) router.push("/");
  }, [user, loading, isAdmin, router]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    const handle = window.setTimeout(() => {
      void load(search);
    }, 200);
    return () => window.clearTimeout(handle);
  }, [user?.id, isAdmin, search]);

  async function load(q: string) {
    setBusy(true);
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("get_admin_members", {
      p_search: q.trim() || null,
    });
    setBusy(false);
    if (rpcError) {
      if (isSetupGap(rpcError)) {
        setSetupRequired(true);
        return;
      }
      setError(rpcError.message);
      return;
    }
    setSetupRequired(false);
    setError(null);
    setRows((data || []) as AdminMemberRecord[]);
  }

  if (loading || !user || !isAdmin) return null;

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <p className="mb-4">
          <Link href="/admin" className="text-gold-700 font-medium hover:underline text-sm">
            Back to admin
          </Link>
        </p>
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 flex items-center gap-2">
          <Users className="w-8 h-8" />
          Members
        </h1>
        <p className="text-slate-600 text-sm mb-6">
          Full records for admins only, including answers members hid from their public profile.
        </p>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 mb-6"
        />
        {setupRequired ? (
          <p className="text-slate-600 text-sm">
            Run demographics-setup.sql in the Supabase SQL Editor to load the member list.
          </p>
        ) : error ? (
          <p className="text-red-600 text-sm">{error}</p>
        ) : busy && rows.length === 0 ? (
          <p className="text-slate-500 text-sm">Loading...</p>
        ) : rows.length === 0 ? (
          <p className="text-slate-500 text-sm">No members match that search.</p>
        ) : (
          <ul className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {rows.map((row) => (
              <li key={row.id}>
                <Link href={`/admin/members/${row.id}`} className="block p-4 hover:bg-slate-50">
                  <p className="font-medium text-cloud-dusk">{row.full_name || "No name"}</p>
                  <p className="text-sm text-slate-600">{row.email}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatRoleLabel(row.role)} · {membershipLabel(row.membership_tier)} ·{" "}
                    {accountStatusLabel(parseAccountStatus(row.account_status, row.is_approved))}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
