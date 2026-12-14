import type { Metadata } from "next";
import FundingSavedList from "@/components/funding/FundingSavedList";

export const metadata: Metadata = {
  title: "Saved funding | SpectorStudios",
  description: "Funding listings you saved, with deadline countdowns.",
};

export default function FundingSavedPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Saved funding</h1>
        <p className="text-slate-600 mb-8">
          Listings you bookmarked. Deadline countdowns are included with Creator Membership.
        </p>
        <FundingSavedList />
      </div>
    </main>
  );
}
