import type { Metadata } from "next";
import VenueMapClientSection from "./VenueMapClientSection";
import { DSO_VENUES_SOURCE_URL } from "@/lib/dso-venues";

export const metadata: Metadata = {
  title: "Venue Map | SpectorStudios",
  description:
    "Map of screening and production venues with accessibility features, from the Disability Screen Office (DSO ORPHE).",
};

export default function VenueMapPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Venue map</h1>
        <p className="text-slate-600 mb-4 max-w-2xl">
          Screening and production venues with accessibility features, listed by the Disability
          Screen Office. Click a pin for the address and features copied from that listing.
        </p>
        <p className="text-sm text-slate-600 mb-8">
          <a
            href={DSO_VENUES_SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold-800 hover:underline"
          >
            Source: DSO ORPHE
          </a>
        </p>
        <VenueMapClientSection />
      </div>
    </main>
  );
}
