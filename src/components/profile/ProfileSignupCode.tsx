"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  applySignupCode,
  lookupSignupCode,
  type SignupCodeKind,
} from "@/lib/signup-codes";
import { ShowOnDirectoryToggle } from "@/components/profile/VisibilityToggles";
import type { ProfileVisibility } from "@/lib/profile-visibility";

export default function ProfileSignupCode({
  isDonor,
  isPartner,
  visibility,
  onVisibility,
  onApplied,
}: {
  isDonor: boolean;
  isPartner: boolean;
  visibility: ProfileVisibility;
  onVisibility: (next: ProfileVisibility) => void;
  onApplied: (next: { isDonor: boolean; isPartner: boolean }) => void;
}) {
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<SignupCodeKind | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const trimmed = code.trim();
    setError(null);
    if (!trimmed) {
      setKind(null);
      setHint(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void lookupSignupCode(createClient(), trimmed).then((result) => {
        if (result.setupRequired) {
          setKind(null);
          setHint("Donor and Partner codes are setting up. Try again shortly.");
          return;
        }
        if (result.kind) {
          setKind(result.kind);
          setHint(
            result.kind === "donor"
              ? "This code will list you as a Donor."
              : "This code will list you as a Partner."
          );
          return;
        }
        setKind(null);
        setHint("That code is not valid.");
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [code]);

  async function handleApply() {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const result = await applySignupCode(createClient(), code);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onApplied({ isDonor: result.isDonor, isPartner: result.isPartner });
      setNotice(
        result.kind === "donor" ? "You are now listed as a Donor." : "You are now listed as a Partner."
      );
      setCode("");
      setKind(null);
      setHint(null);
    } finally {
      setBusy(false);
    }
  }

  const listed = [isPartner ? "Partner" : null, isDonor ? "Donor" : null].filter(Boolean).join(" and ");

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-3">
      <h2 className="text-lg font-semibold text-slate-800">Donor and Partner</h2>
      {listed ? (
        <p className="text-sm text-slate-600">You are listed as {listed}.</p>
      ) : (
        <p className="text-sm text-slate-600">
          Enter a code from Spector Studios to add Donor or Partner to your listing. You do not
          need a code to stay a film member.
        </p>
      )}
      {listed ? (
        <p className="text-xs text-slate-500">
          Have another code? Enter it below. Film member profiles do not need a code.
        </p>
      ) : null}

      <label className="block text-sm font-medium text-slate-700">
        Donor or Partner code
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="mt-1 w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500 bg-white"
          placeholder="Code from Spector Studios"
        />
      </label>
      {hint && <p className="text-sm text-slate-600">{hint}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-cloud-dusk">{notice}</p>}
      <button
        type="button"
        disabled={busy || !code.trim()}
        onClick={() => void handleApply()}
        className="px-4 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
      >
        {busy ? "Adding..." : kind === "donor" ? "Add Donor" : kind === "partner" ? "Add Partner" : "Add to profile"}
      </button>

      {isPartner && (
        <ShowOnDirectoryToggle
          checked={visibility.show_partner}
          onChange={(show_partner) => onVisibility({ ...visibility, show_partner })}
        />
      )}
      {isDonor && (
        <ShowOnDirectoryToggle
          checked={visibility.show_donor}
          onChange={(show_donor) => onVisibility({ ...visibility, show_donor })}
        />
      )}
    </div>
  );
}
