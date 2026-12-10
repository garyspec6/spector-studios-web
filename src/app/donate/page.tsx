import type { Metadata } from "next";
import DonateForm from "@/components/donate/DonateForm";
import { isStripeConfigured } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Donate | SpectorStudios",
  description: "Support Spector Studios training, workshops, and accessible production.",
};

export default function DonatePage() {
  const ready = isStripeConfigured();

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-3">Donate</h1>
        <p className="text-slate-600 mb-8 leading-relaxed">
          Support training, workshops, and accessible production. Gifts help keep programs open for
          crew and cast.
        </p>
        {ready ? (
          <DonateForm />
        ) : (
          <div className="surface-card p-6 sm:p-8">
            <p className="text-cloud-dusk font-semibold">Donations coming soon</p>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">
              Checkout is not connected yet. When Stripe is linked, you will be able to give a one
              time or monthly amount from this page.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
