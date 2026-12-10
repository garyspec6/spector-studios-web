"use client";

import { useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

export type VenueCategory = "screening" | "accessible" | "festival";

export interface VenuePlace {
  id: string;
  name: string;
  category: VenueCategory;
  description?: string;
  lat: number;
  lng: number;
}

const defaultCenter: LatLngExpression = [43.6532, -79.3832];

const categoryMeta: Record<
  VenueCategory,
  { label: string; color: string; fill: string }
> = {
  screening: { label: "Screening venues", color: "#1d4ed8", fill: "#3b82f6" },
  accessible: { label: "Accessible venues", color: "#15803d", fill: "#22c55e" },
  festival: { label: "Festivals", color: "#7c3aed", fill: "#a855f7" },
};

const sampleVenues: VenuePlace[] = [
  {
    id: "s1",
    name: "TIFF Bell Lightbox",
    category: "screening",
    description: "Year-round screenings and industry events.",
    lat: 43.6471,
    lng: -79.3936,
  },
  {
    id: "s2",
    name: "Revue Cinema",
    category: "screening",
    description: "Neighbourhood rep and community screenings.",
    lat: 43.649,
    lng: -79.4471,
  },
  {
    id: "a1",
    name: "Fully accessible venue (sample)",
    category: "accessible",
    description: "Example pin — replace with verified accessible screening locations.",
    lat: 43.6612,
    lng: -79.383,
  },
  {
    id: "a2",
    name: "Community arts centre (sample)",
    category: "accessible",
    description: "Ramp access, hearing loop — confirm details before listing.",
    lat: 43.6421,
    lng: -79.4026,
  },
  {
    id: "f1",
    name: "Toronto International Film Festival",
    category: "festival",
    description: "Annual festival cluster — downtown core.",
    lat: 43.6471,
    lng: -79.3936,
  },
  {
    id: "f2",
    name: "Regional film festival (sample)",
    category: "festival",
    description: "Example festival location outside the core.",
    lat: 43.7,
    lng: -79.45,
  },
];

export default function VenueMapInner() {
  const [visible, setVisible] = useState<Record<VenueCategory, boolean>>({
    screening: true,
    accessible: true,
    festival: true,
  });

  const filtered = useMemo(
    () => sampleVenues.filter((v) => visible[v.category]),
    [visible]
  );

  function toggle(cat: VenueCategory) {
    setVisible((prev) => ({ ...prev, [cat]: !prev[cat] }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <p className="text-slate-600 text-sm max-w-xl">
          Toggle layers to show screening venues, accessible venues, and festivals. Sample pins
          around Toronto — swap for your real list or load from a database later.
        </p>
        <fieldset className="flex flex-wrap gap-3 border border-slate-200 rounded-xl px-4 py-3 bg-white">
          <legend className="sr-only">Map layers</legend>
          {(Object.keys(categoryMeta) as VenueCategory[]).map((cat) => {
            const meta = categoryMeta[cat];
            return (
              <label
                key={cat}
                className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={visible[cat]}
                  onChange={() => toggle(cat)}
                  className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
                />
                <span
                  className="inline-block w-3 h-3 rounded-full shrink-0 border border-white shadow"
                  style={{ backgroundColor: meta.fill }}
                  aria-hidden
                />
                {meta.label}
              </label>
            );
          })}
        </fieldset>
      </div>

      <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-md bg-slate-100 h-[min(70vh,560px)] w-full z-0">
        <MapContainer
          center={defaultCenter}
          zoom={11}
          scrollWheelZoom
          className="h-full w-full [&_.leaflet-control-attribution]:text-[10px]"
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filtered.map((v) => {
            const meta = categoryMeta[v.category];
            return (
              <CircleMarker
                key={v.id}
                center={[v.lat, v.lng]}
                radius={11}
                pathOptions={{
                  color: meta.color,
                  fillColor: meta.fill,
                  fillOpacity: 0.75,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <p className="font-semibold text-cloud-dusk">{v.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{meta.label}</p>
                    {v.description && (
                      <p className="text-sm text-slate-600 mt-2">{v.description}</p>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
