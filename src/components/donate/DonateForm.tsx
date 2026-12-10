"use client";

import { useState } from "react";
import { DONATE_MAX_CAD, DONATE_MIN_CAD, DONATE_PRESETS_CAD } from "@/lib/donate-amounts";

type Frequency = "once" | "monthly";

export default function DonateForm() {
  const [preset, setPreset] = useState<number | "custom">(50);
  const [custom, setCustom] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("once");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amount =
    preset === "custom" ? Number(custom) : preset;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!Number.isFinite(amount) || amount < DONATE_MIN_CAD || amount > DONATE_MAX_CAD) {
      setError(`Enter an amount from $${DONATE_MIN_CAD} to $${DONATE_MAX_CAD} CAD.`);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/donate/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, frequency }),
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

  return (
    <form onSubmit={handleSubmit} className="surface-card p-6 sm:p-8 space-y-6">
      <fieldset>
        <legend className="text-sm font-medium text-slate-700 mb-3">Amount (CAD)</legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DONATE_PRESETS_CAD.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPreset(n)}
              className={`rounded-xl py-3 text-sm font-semibold border transition-colors ${
                preset === n
                  ? "border-gold-500 bg-gold-50 text-cloud-dusk"
                  : "border-slate-200 bg-white text-slate-700 hover:border-gold-300"
              }`}
            >
              ${n}
            </button>
          ))}
        </div>
        <label className="block mt-3">
          <span className="text-sm text-slate-600">Custom amount</span>
          <input
            type="number"
            min={DONATE_MIN_CAD}
            max={DONATE_MAX_CAD}
            step="1"
            value={preset === "custom" ? custom : ""}
            onChange={(e) => {
              setPreset("custom");
              setCustom(e.target.value);
            }}
            onFocus={() => setPreset("custom")}
            className="mt-1 w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
            placeholder={`$${DONATE_MIN_CAD} or more`}
          />
        </label>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium text-slate-700 mb-3">How often</legend>
        <div className="flex flex-wrap gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="radio"
              name="frequency"
              checked={frequency === "once"}
              onChange={() => setFrequency("once")}
              className="border-slate-300 text-gold-600 focus:ring-gold-500"
            />
            One time
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="radio"
              name="frequency"
              checked={frequency === "monthly"}
              onChange={() => setFrequency("monthly")}
              className="border-slate-300 text-gold-600 focus:ring-gold-500"
            />
            Monthly
          </label>
        </div>
      </fieldset>

      {error ? <p className="text-red-600 text-sm">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold hover:from-gold-400 hover:to-gold-500 disabled:opacity-60 shadow-md shadow-gold-900/15"
      >
        {loading ? "Opening checkout..." : "Continue to checkout"}
      </button>
      <p className="text-xs text-slate-500 text-center">
        You will finish payment on Stripe. Spector Studios never stores card numbers on this site.
      </p>
    </form>
  );
}
