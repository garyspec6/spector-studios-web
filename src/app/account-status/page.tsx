"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";

export default function AccountStatusPage() {
  const { user, loading, accountStatus, accountStatusReason, isAdmin } = useAuth();
  const router = useRouter();

  async function logOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (e) {
      console.error("[account-status] Log out failed:", e);
    }
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="pt-32 pb-16 px-4 min-h-screen">
        <p className="text-slate-500 text-sm">Loading...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="pt-32 pb-16 px-4 min-h-screen">
        <div className="max-w-lg mx-auto rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="gold-3d-solid text-3xl font-bold mb-3">Account</h1>
          <p className="text-slate-600 text-sm">
            <Link href="/login" className="text-gold-800 font-semibold hover:underline">
              Log in
            </Link>{" "}
            to see your account status.
          </p>
        </div>
      </main>
    );
  }

  const rejected = accountStatus === "rejected" && !isAdmin;
  const suspended = accountStatus === "suspended" && !isAdmin;

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-lg mx-auto rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h1 className="gold-3d-solid text-3xl font-bold">
          {rejected ? "Not approved" : suspended ? "Membership removed" : "Account status"}
        </h1>
        {rejected ? (
          <>
            <p className="text-slate-700 leading-relaxed">
              Your signup was not approved. You cannot use member areas on this site.
            </p>
            {accountStatusReason && (
              <p className="text-sm text-slate-600 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                {accountStatusReason}
              </p>
            )}
          </>
        ) : suspended ? (
          <>
            <p className="text-slate-700 leading-relaxed">
              This membership was removed. You cannot log in to member areas or use the site as a
              member.
            </p>
            {accountStatusReason && (
              <p className="text-sm text-slate-600 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                {accountStatusReason}
              </p>
            )}
          </>
        ) : (
          <p className="text-slate-600 text-sm">Your account is in good standing.</p>
        )}
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/" className="text-gold-800 font-semibold text-sm hover:underline">
            Home
          </Link>
          <button type="button" onClick={() => void logOut()} className="text-slate-600 text-sm font-medium hover:underline">
            Log out
          </button>
        </div>
      </div>
    </main>
  );
}
