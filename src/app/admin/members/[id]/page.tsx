"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { isSetupGap } from "@/lib/supabase/missing";
import AdminMemberDetail from "@/components/admin/AdminMemberDetail";
import AdminMemberIdentity from "@/components/admin/AdminMemberIdentity";
import AdminMemberActions from "@/components/admin/AdminMemberActions";
import type { AdminMemberRecord } from "@/lib/admin-members";

export default function AdminMemberPage() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [member, setMember] = useState<AdminMemberRecord | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login?next=/admin/members");
    if (!loading && user && !isAdmin) router.push("/");
  }, [user, loading, isAdmin, router]);

  useEffect(() => {
    if (!user || !isAdmin || !id) return;
    async function load() {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("get_admin_member", { p_id: id });
      if (rpcError) {
        if (isSetupGap(rpcError)) setSetupRequired(true);
        else setError(rpcError.message);
        setReady(true);
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      setMember((row as AdminMemberRecord) || null);
      setReady(true);
    }
    void load();
  }, [user?.id, isAdmin, id]);

  if (loading || !user || !isAdmin) return null;

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <p className="mb-4 flex flex-wrap gap-4 text-sm">
          <Link href="/admin" className="text-gold-700 font-medium hover:underline">
            Back to admin
          </Link>
          <Link href="/admin/members" className="text-gold-700 font-medium hover:underline">
            All members
          </Link>
        </p>
        <h1 className="gold-3d-solid text-3xl font-bold mb-6">Member record</h1>
        {setupRequired && (
          <p className="text-slate-600 text-sm">
            Run demographics-setup.sql in the Supabase SQL Editor to load full member records.
          </p>
        )}
        {error && <p className="text-red-600 text-sm">{error}</p>}
        {ready && !setupRequired && !error && !member && (
          <p className="text-slate-600">No member with that id, or you are not an admin.</p>
        )}
        {member && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <AdminMemberDetail member={member} />
            <AdminMemberIdentity member={member} />
            <AdminMemberActions
              member={member}
              currentUserId={user.id}
              onChanged={(next) => {
                if (next === "deleted") {
                  router.push("/admin/members");
                  return;
                }
                setMember({ ...member, ...next });
              }}
            />
          </div>
        )}
      </div>
    </main>
  );
}
