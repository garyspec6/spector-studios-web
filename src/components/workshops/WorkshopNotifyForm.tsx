"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isMissingRpc, isSetupGap } from "@/lib/supabase/missing";

type RpcResult = { success?: boolean; error?: string };

function parseRpc(data: unknown): RpcResult | null {
  if (!data || typeof data !== "object") return null;
  return data as RpcResult;
}

export default function WorkshopNotifyForm({
  source = "workshops",
  defaultEmail = "",
  embedded = false,
}: {
  source?: string;
  defaultEmail?: string;
  embedded?: boolean;
}) {
  const [email, setEmail] = useState(defaultEmail);
  const [optIn, setOptIn] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  useEffect(() => {
    if (defaultEmail && !email) setEmail(defaultEmail);
  }, [defaultEmail, email]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorDetail(null);
    if (!optIn) {
      setStatus("err");
      setErrorDetail("Check the box to opt in. We will not add you otherwise.");
      return;
    }
    const emailVal = email.trim();
    if (!emailVal || !emailVal.includes("@")) {
      setStatus("err");
      setErrorDetail("Enter a valid email.");
      return;
    }
    try {
      const apiRes = await fetch("/api/workshops/opt-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailVal, optIn: true, source }),
      });
      if (apiRes.ok) {
        setStatus("ok");
        setOptIn(false);
        return;
      }
      const apiBody = (await apiRes.json().catch(() => null)) as { error?: string } | null;
      if (apiBody?.error && apiRes.status === 400) {
        setStatus("err");
        setErrorDetail(apiBody.error);
        return;
      }
      const supabase = createClient();
      const { data, error } = await supabase.rpc("submit_workshop_announcement_opt_in", {
        p_email: emailVal,
        p_opt_in: true,
        p_source: source,
      });
      if (error) {
        if (isMissingRpc(error) || isSetupGap(error)) {
          setStatus("err");
          setErrorDetail("Could not save your opt in. Please try again shortly.");
          return;
        }
        setStatus("err");
        setErrorDetail("Could not save your opt in. Please try again shortly.");
        return;
      }
      const result = parseRpc(data);
      if (result && result.success === false) {
        setStatus("err");
        setErrorDetail(result.error || "Could not save your opt in.");
        return;
      }
      setStatus("ok");
      setOptIn(false);
    } catch {
      setStatus("err");
      setErrorDetail("Could not save your opt in. Please try again shortly.");
    }
  }

  return (
    <section
      id="workshop-notify"
      aria-labelledby="workshop-notify-heading"
      className={embedded ? "" : "surface-card p-6 sm:p-8 mb-10"}
    >
      <h2
        id="workshop-notify-heading"
        className={
          embedded
            ? "text-cloud-dusk text-lg font-semibold mb-2"
            : "gold-3d-solid text-2xl font-bold mb-2"
        }
      >
        Workshop emails
      </h2>
      <p className="text-slate-600 text-sm mb-5 max-w-2xl">
        Opt in if you want us to email you when a new workshop is announced. This is off unless you
        check the box and submit.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label htmlFor="workshop-notify-email" className="block text-sm font-medium text-cloud-dusk mb-1">
            Email
          </label>
          <input
            id="workshop-notify-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500 bg-white"
          />
        </div>
        <label className="flex items-start gap-3 text-sm text-cloud-dusk cursor-pointer">
          <input
            type="checkbox"
            checked={optIn}
            onChange={(e) => setOptIn(e.target.checked)}
            className="mt-1 rounded border-slate-300 text-gold-600 focus:ring-gold-500"
          />
          <span>Email me when new workshops are announced.</span>
        </label>
        {status === "ok" && (
          <p className="text-gold-700 text-sm font-medium">
            Thanks. We will email you when a new workshop is announced.
          </p>
        )}
        {status === "err" && errorDetail && (
          <p className="text-red-700 text-sm">{errorDetail}</p>
        )}
        <button
          type="submit"
          disabled={status === "sending" || !optIn}
          className="px-5 py-2.5 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
        >
          {status === "sending" ? "Saving..." : "Opt in"}
        </button>
      </form>
    </section>
  );
}
