import type { Metadata } from "next";
import FundingBoard from "@/components/funding/FundingBoard";

export const metadata: Metadata = {
  title: "Funding Finder | Spector Studios",
  description: "Canadian film grants, funds, tax credits, labs, and residencies.",
};

export default function FundingPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Funding Finder</h1>
        <p className="text-slate-600 mb-8">
          Canadian film grants, funds, tax credits, labs, and residencies. Anyone can browse. Creator
          Membership unlocks saves and deadline countdowns. Confirm every amount and date with the
          funder before you apply.
        </p>
        <FundingBoard />
      </div>
    </main>
  );
}
