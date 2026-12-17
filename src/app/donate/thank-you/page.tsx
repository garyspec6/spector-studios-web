import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Thank you | Spector Studios",
};

export default function DonateThankYouPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-xl mx-auto surface-card p-6 sm:p-8 text-center">
        <h1 className="gold-3d-solid text-3xl font-bold mb-4">Thank you</h1>
        <p className="text-slate-600 leading-relaxed">
          Your gift supports training, workshops, and accessible production at Spector Studios.
          Stripe will email a receipt if one is enabled on the account.
        </p>
        <Link
          href="/"
          className="inline-flex mt-8 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-5 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/15"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
