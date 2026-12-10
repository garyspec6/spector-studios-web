"use client";

import dynamic from "next/dynamic";

const VenueMapInner = dynamic(
  () => import("@/components/venue-map/VenueMapInner"),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center h-[min(70vh,560px)] text-slate-500">
        Loading map...
      </div>
    ),
  }
);

export default function VenueMapClientSection() {
  return <VenueMapInner />;
}
