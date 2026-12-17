import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Membership started | Spector Studios",
};

export default function MembershipSuccessPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-xl mx-auto surface-card p-6 sm:p-8 text-center">
        <h1 className="gold-3d-solid text-3xl font-bold mb-4">You are in</h1>
        <p className="text-slate-600 leading-relaxed">
          Thanks for joining. Stripe will email a receipt if receipts are enabled. Your plan may take
          a few seconds to appear. Refresh if the hours page still looks locked.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/hours"
            className="inline-flex rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-5 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/15"
          >
            Call sheets and hours
          </Link>
          <Link
            href="/payment"
            className="inline-flex rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold py-3 px-5 hover:bg-slate-50"
          >
            Manage billing
          </Link>
        </div>
      </div>
    </main>
  );
}
