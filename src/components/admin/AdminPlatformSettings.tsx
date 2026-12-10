"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { PlatformSettings } from "@/types/database";
import { FileText, Settings, CreditCard, CalendarDays } from "lucide-react";

const STORAGE_KEY = "ss_platform_settings";

type SettingsState = Pick<
  PlatformSettings,
  "send_contracts_automatically" | "track_payments" | "manage_workshops"
>;

const defaultSettings: SettingsState = {
  send_contracts_automatically: false,
  track_payments: false,
  manage_workshops: false,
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
];

export default function AdminPlatformSettings() {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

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
            "Could not load platform settings from Supabase. Using this browser only until you run supabase/platform-settings-setup.sql."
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
          });
          setUsingLocalFallback(false);
        } else {
          setUsingLocalFallback(true);
          setSettings(readLocal());
          setHint(
            "No platform_settings row yet. Run supabase/platform-settings-setup.sql in the SQL Editor."
          );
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
        "Saved in this browser only. Run supabase/platform-settings-setup.sql and ensure you are an admin to sync to the database."
      );
    } else {
      setUsingLocalFallback(false);
      setHint(null);
    }
    setSavingKey(null);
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
    </section>
  );
}
