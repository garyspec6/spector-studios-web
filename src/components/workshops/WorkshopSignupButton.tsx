"use client";

import { useState } from "react";
import { WORKSHOP_PRICE_CAD, type WorkshopEvent } from "@/lib/workshop-events";
import type { WorkshopSpotStats } from "@/lib/workshop-signups";

type Props = {
  event: WorkshopEvent;
  spots?: WorkshopSpotStats | null;
  stripeReady: boolean;
};

export default function WorkshopSignupButton({ event, spots, stripeReady }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const soldOut = Boolean(spots?.soldOut);
  const remaining = spots?.remaining;
  const capacity = spots?.capacity;

  async function handleSignup() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/workshops/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workshopEventId: event.id }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Checkout could not start.");
      }
      window.location.href = data.url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Checkout could not start.");
      setLoading(false);
    }
  }

  if (!stripeReady) {
    return (
      <p className="mt-3 text-sm text-slate-600">
        ${WORKSHOP_PRICE_CAD} CAD · Signup opens when Stripe is connected.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm text-slate-600">
        <span className="font-semibold text-cloud-dusk">${WORKSHOP_PRICE_CAD} CAD</span>
        {typeof remaining === "number" && typeof capacity === "number" ? (
          soldOut ? (
            <span> · Sold out ({capacity} spots)</span>
          ) : (
            <span>
              {" "}
              · {remaining} of {capacity} spots left
            </span>
          )
        ) : (
          <span> · Up to {capacity ?? 60} spots</span>
        )}
      </p>
      {soldOut ? (
        <p className="text-sm font-semibold text-slate-700">Sold out</p>
      ) : (
        <button
          type="button"
          onClick={handleSignup}
          disabled={loading}
          className="inline-flex rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-2.5 px-4 hover:from-gold-400 hover:to-gold-500 disabled:opacity-60 shadow-md shadow-gold-900/15"
        >
          {loading ? "Opening checkout..." : `Sign up · $${WORKSHOP_PRICE_CAD} CAD`}
        </button>
      )}
      {error ? <p className="text-red-600 text-sm">{error}</p> : null}
    </div>
  );
}
