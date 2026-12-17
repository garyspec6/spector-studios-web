import type { Metadata } from "next";
import Link from "next/link";
import { displayWorkshopTitle, workshopById } from "@/lib/workshop-events";

export const metadata: Metadata = {
  title: "Workshop signup confirmed | Spector Studios",
};

type Props = {
  searchParams?: Promise<{ workshop?: string }> | { workshop?: string };
};

export default async function WorkshopSignupThankYouPage({ searchParams }: Props) {
  const params = searchParams instanceof Promise ? await searchParams : searchParams;
  const event = params?.workshop ? workshopById(params.workshop) : undefined;
  const title = event ? displayWorkshopTitle(event.title) : null;

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-xl mx-auto surface-card p-6 sm:p-8 text-center">
        <h1 className="gold-3d-solid text-3xl font-bold mb-4">You are signed up</h1>
        <p className="text-slate-600 leading-relaxed">
          {title ? (
            <>
              Thanks for registering for <span className="font-semibold text-cloud-dusk">{title}</span>.
            </>
          ) : (
            <>Thanks for registering for this workshop.</>
          )}{" "}
          Stripe will email a receipt if receipts are enabled. Your spot is held once payment
          completes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/workshops"
            className="inline-flex rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-5 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/15"
          >
            Back to workshops
          </Link>
        </div>
      </div>
    </main>
  );
}
