import type { Metadata } from "next";
import VenueMapClientSection from "./VenueMapClientSection";

export const metadata: Metadata = {
  title: "Venue Map | SpectorStudios",
  description:
    "Interactive map of screening venues, accessible venues, and film festivals.",
};

export default function VenueMapPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Venue map</h1>
        <p className="text-slate-600 mb-8 max-w-2xl">
          Explore screening venues, accessible venues, and festivals on an interactive map.
        </p>
        <VenueMapClientSection />
      </div>
    </main>
  );
}
