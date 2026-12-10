"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CircleMarker, Popup, TileLayer, useMap } from "react-leaflet";
import { LeafletProvider, createLeafletContext } from "@react-leaflet/core";
import { Map as LeafletMap, type LatLngExpression, type LatLngBoundsExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  DSO_VENUES,
  DSO_VENUES_SOURCE_URL,
  type DsoVenue,
  type DsoVenueKind,
} from "@/lib/dso-venues";

type LeafletDiv = HTMLDivElement & { _leaflet_id?: number };

/** Leaflet MapContainer double-inits under Strict Mode/Fast Refresh. Create the map once in an effect and tear it down on unmount. */
function SafeLeafletMap({
  center,
  zoom,
  className,
  children,
}: {
  center: LatLngExpression;
  zoom: number;
  className?: string;
  children: ReactNode;
}) {
  const containerRef = useRef<LeafletDiv | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const [map, setMap] = useState<LeafletMap | null>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    if (node._leaflet_id) {
      delete node._leaflet_id;
    }

    const instance = new LeafletMap(node, { scrollWheelZoom: true });
    instance.setView(center, zoom);
    mapRef.current = instance;
    setMap(instance);
    const frame = window.requestAnimationFrame(() => {
      instance.invalidateSize();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      instance.remove();
      mapRef.current = null;
      if (node._leaflet_id) {
        delete node._leaflet_id;
      }
      setMap(null);
    };
    // Init once per mount. Center/zoom are the starting view; FitToVenues adjusts after.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={containerRef} className={className} style={{ height: "100%", width: "100%" }}>
      {map ? (
        <LeafletProvider value={createLeafletContext(map)}>{children}</LeafletProvider>
      ) : null}
    </div>
  );
}

const defaultCenter: LatLngExpression = [56.13, -106.35];

const kindMeta: Record<DsoVenueKind, { label: string; color: string; fill: string }> = {
  screening: { label: "Screening venues", color: "#1d4ed8", fill: "#3b82f6" },
  production: { label: "Production venues", color: "#15803d", fill: "#22c55e" },
};

function pinStyle(kinds: DsoVenueKind[]) {
  if (kinds.includes("screening") && kinds.includes("production")) {
    return { color: "#b45309", fill: "#d97706", label: "Screening and production" };
  }
  const k = kinds[0] ?? "screening";
  return { ...kindMeta[k], label: kindMeta[k].label.replace(/s$/, "") };
}

function FitToVenues({ points }: { points: LatLngExpression[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length < 1) return;
    const bounds = points as LatLngBoundsExpression;
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 12 });
  }, [map, points]);
  return null;
}

function VenuePopup({ venue }: { venue: DsoVenue }) {
  const style = pinStyle(venue.kinds);
  return (
    <div className="min-w-[220px] max-w-[280px] max-h-64 overflow-y-auto">
      <p className="font-semibold text-cloud-dusk">{venue.name}</p>
      {venue.address ? (
        <p className="text-xs text-slate-600 mt-1">{venue.address}</p>
      ) : null}
      <p className="text-xs text-slate-500 mt-1">{style.label}</p>
      {venue.features.map((group) => (
        <div key={group.group} className="mt-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {group.group}
          </p>
          <ul className="list-disc list-inside text-xs text-slate-700 mt-0.5 space-y-0.5">
            {group.items.slice(0, 8).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-xs mt-3">
        <a
          href={venue.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-gold-800 hover:underline"
        >
          Source: DSO ORPHE
        </a>
      </p>
    </div>
  );
}

export default function VenueMapInner() {
  const [visible, setVisible] = useState<Record<DsoVenueKind, boolean>>({
    screening: true,
    production: true,
  });

  const placed = useMemo(
    () => DSO_VENUES.filter((v) => v.lat != null && v.lng != null),
    []
  );
  const unplaced = useMemo(
    () => DSO_VENUES.filter((v) => v.lat == null || v.lng == null),
    []
  );

  const filtered = useMemo(
    () => placed.filter((v) => v.kinds.some((k) => visible[k])),
    [placed, visible]
  );

  const points = useMemo(
    () => filtered.map((v) => [v.lat as number, v.lng as number] as LatLngExpression),
    [filtered]
  );

  function toggle(kind: DsoVenueKind) {
    setVisible((prev) => ({ ...prev, [kind]: !prev[kind] }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-start justify-between">
        <p className="text-slate-600 text-sm max-w-xl">
          {placed.length} venues on the map from the Disability Screen Office listing.
          Toggle screening and production layers. Features are copied from each DSO page.
        </p>
        <fieldset className="flex flex-wrap gap-3 border border-slate-200 rounded-xl px-4 py-3 bg-white">
          <legend className="sr-only">Map layers</legend>
          {(Object.keys(kindMeta) as DsoVenueKind[]).map((kind) => {
            const meta = kindMeta[kind];
            return (
              <label
                key={kind}
                className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={visible[kind]}
                  onChange={() => toggle(kind)}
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
        <SafeLeafletMap
          center={defaultCenter}
          zoom={4}
          className="h-full w-full [&_.leaflet-control-attribution]:text-[10px]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitToVenues points={points} />
          {filtered.map((v) => {
            const style = pinStyle(v.kinds);
            return (
              <CircleMarker
                key={v.id}
                center={[v.lat as number, v.lng as number]}
                radius={9}
                pathOptions={{
                  color: style.color,
                  fillColor: style.fill,
                  fillOpacity: 0.75,
                  weight: 2,
                }}
              >
                <Popup>
                  <VenuePopup venue={v} />
                </Popup>
              </CircleMarker>
            );
          })}
        </SafeLeafletMap>
      </div>

      {unplaced.length > 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-slate-700">
          <p className="font-semibold text-cloud-dusk mb-1">Could not place on the map</p>
          <ul className="list-disc list-inside space-y-1">
            {unplaced.map((v) => (
              <li key={v.id}>
                {v.name}
                {v.address ? `, ${v.address}` : ""}. The DSO listing has no map marker or street
                address.{" "}
                <a
                  href={v.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-gold-800 hover:underline"
                >
                  DSO listing
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="text-sm text-slate-600">
        <a
          href={DSO_VENUES_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-gold-800 hover:underline"
        >
          Source: DSO ORPHE
        </a>
        {" "}
        (Disability Screen Office, venues with accessibility features). Pins use the listing&apos;s
        map coordinates when present. Three venues without a DSO pin were placed with OpenStreetMap
        Nominatim from the listed name and city.
      </p>
    </div>
  );
}
