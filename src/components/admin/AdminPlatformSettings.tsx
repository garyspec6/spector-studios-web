"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { PlatformSettings } from "@/types/database";
import { FileText, Settings, CreditCard, CalendarDays, Unlock } from "lucide-react";
import { isMissingRelation } from "@/lib/supabase/missing";
import {
  adminSaveSignupCodes,
  PLATFORM_SETTINGS_THEN_CODES_HINT,
  SIGNUP_CODES_SQL_HINT,
} from "@/lib/signup-codes";

const STORAGE_KEY = "ss_platform_settings";

type SettingsState = Pick<
  PlatformSettings,
  "send_contracts_automatically" | "track_payments" | "manage_workshops" | "open_highest_tier"
>;

const defaultSettings: SettingsState = {
  send_contracts_automatically: false,
  track_payments: false,
  manage_workshops: false,
  open_highest_tier: true,
};

const toggles: {
  key: keyof SettingsState;
  label: string;
  description: string;
  icon: typeof FileText;
}[] = [
  {
    key: "send_contracts_automatically",
    label: "Send contracts automatically",
    description:
      "When integrated with e-sign or email, trigger partner or member agreements without manual sends.",
    icon: FileText,
  },
  {
    key: "track_payments",
    label: "Track payments",
    description:
      "Record membership and partner invoices in one place (connect Stripe or accounting when ready).",
    icon: CreditCard,
  },
  {
    key: "manage_workshops",
    label: "Manage workshops",
    description:
      "Schedule sessions, cap attendance, and sync with your workshop page and notifications.",
    icon: CalendarDays,
  },
  {
    key: "open_highest_tier",
    label: "Open highest Tier for approved members",
    description:
      "Temporary until Stripe is connected. Approved members can use all Tier 3 resources. Turn this off to go back to each member's saved plan. Saved plans are not changed.",
    icon: Unlock,
  },
];

export default function AdminPlatformSettings() {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [partnerCode, setPartnerCode] = useState("");
  const [donorCode, setDonorCode] = useState("");
  const [savingCodes, setSavingCodes] = useState(false);
  const [codesSetup, setCodesSetup] = useState(false);

  const readLocal = useCallback(() => {
    if (typeof window === "undefined") return defaultSettings;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSettings;
      const parsed = JSON.parse(raw) as Partial<SettingsState>;
      return { ...defaultSettings, ...parsed };
    } catch {
      return defaultSettings;
    }
  }, []);

  const writeLocal = useCallback((next: SettingsState) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      setHint(null);
      try {
        const { data, error } = await supabase
          .from("platform_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle();

        if (cancelled) return;

        if (error) {
          setUsingLocalFallback(true);
          setSettings(readLocal());
          setHint(
            isMissingRelation(error)
              ? PLATFORM_SETTINGS_THEN_CODES_HINT
              : "Could not load platform settings from the database. Using this browser only until setup SQL is run."
          );
          setLoading(false);
          return;
        }

        if (data) {
          const row = data as PlatformSettings;
          setSettings({
            send_contracts_automatically: row.send_contracts_automatically,
            track_payments: row.track_payments,
            manage_workshops: row.manage_workshops,
            open_highest_tier: row.open_highest_tier !== false,
          });
          const hasCodeCols =
            Object.prototype.hasOwnProperty.call(row, "partner_signup_code") &&
            Object.prototype.hasOwnProperty.call(row, "donor_signup_code");
          setPartnerCode(row.partner_signup_code || "");
          setDonorCode(row.donor_signup_code || "");
          setCodesSetup(hasCodeCols);
          setUsingLocalFallback(false);
          if (!hasCodeCols) {
            setHint(SIGNUP_CODES_SQL_HINT);
          }
        } else {
          setUsingLocalFallback(true);
          setSettings(readLocal());
          setHint(PLATFORM_SETTINGS_THEN_CODES_HINT);
        }
      } catch {
        if (!cancelled) {
          setUsingLocalFallback(true);
          setSettings(readLocal());
          setHint("Using saved settings in this browser only.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [readLocal]);

  async function handleToggle(key: keyof SettingsState, checked: boolean) {
    const supabase = createClient();
    const next = { ...settings, [key]: checked };
    setSettings(next);
    setSavingKey(key);

    const { error } = await supabase
      .from("platform_settings")
      .update({
        [key]: checked,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) {
      writeLocal(next);
      setUsingLocalFallback(true);
      setHint(
        "Saved in this browser only. Run docs/platform-settings-setup.sql (setup order step 9) in the SQL Editor, then try again."
      );
    } else {
      setUsingLocalFallback(false);
      setHint(null);
    }
    setSavingKey(null);
  }

  async function saveCodes() {
    setSavingCodes(true);
    const supabase = createClient();
    const result = await adminSaveSignupCodes(supabase, partnerCode, donorCode);
    if (result.ok) {
      setCodesSetup(true);
      setHint(null);
    } else {
      setHint(result.error);
      if (result.setupRequired) setCodesSetup(false);
    }
    setSavingCodes(false);
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <Settings className="w-5 h-5 text-gold-600" />
        Platform settings
      </h2>
      <p className="text-slate-600 text-sm mb-4">
        Control product behaviours for contracts, payments, and workshops. With the database table
        installed, changes apply for all admins.
      </p>

      {hint && (
        <div className="rounded-lg border border-gold-200 bg-gold-50 p-3 text-gold-900 text-sm mb-4">
          {hint}
        </div>
      )}
      {usingLocalFallback && !hint && (
        <p className="text-xs text-slate-500 mb-4">Preferences saved locally in this browser.</p>
      )}

      {loading ? (
        <p className="text-slate-500 text-sm">Loading settings…</p>
      ) : (
        <ul className="space-y-4">
          {toggles.map(({ key, label, description, icon: Icon }) => (
            <li
              key={key}
              className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 py-3 border-b border-slate-100 last:border-0"
            >
              <div className="flex gap-3 min-w-0">
                <Icon className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-800">{label}</p>
                  <p className="text-sm text-slate-600">{description}</p>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                <span className="text-sm text-slate-600 w-9">{settings[key] ? "On" : "Off"}</span>
                <input
                  type="checkbox"
                  className="h-5 w-5 rounded border-slate-300 text-gold-600 focus:ring-gold-500"
                  checked={settings[key]}
                  disabled={!!savingKey}
                  onChange={(e) => handleToggle(key, e.target.checked)}
                />
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
        <p className="font-medium text-slate-800">Donor and Partner signup codes</p>
        <p className="text-sm text-slate-600">
          People can choose Donor or Partner at signup only with the matching code. Film member
          signup does not need a code. Change these anytime.
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block text-sm text-slate-700">
            Partner code
            <input
              type="text"
              value={partnerCode}
              onChange={(e) => setPartnerCode(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
            />
          </label>
          <label className="block text-sm text-slate-700">
            Donor code
            <input
              type="text"
              value={donorCode}
              onChange={(e) => setDonorCode(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
            />
          </label>
        </div>
        <button
          type="button"
          onClick={() => void saveCodes()}
          disabled={savingCodes || loading}
          className="px-4 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
        >
          {savingCodes ? "Saving..." : "Save codes"}
        </button>
        {!codesSetup && !loading && (
          <p className="text-xs text-slate-500">
            {SIGNUP_CODES_SQL_HINT}
          </p>
        )}
      </div>
    </section>
  );
}
