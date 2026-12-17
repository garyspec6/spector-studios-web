"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import { Type } from "lucide-react";
import { applyDyslexiaModeClass, loadDyslexiaMode, saveDyslexiaMode } from "@/lib/dyslexia-mode";

type DyslexiaContextValue = {
  enabled: boolean;
  toggle: () => void;
};

const DyslexiaContext = createContext<DyslexiaContextValue | null>(null);

export function useDyslexiaMode(): DyslexiaContextValue {
  const ctx = useContext(DyslexiaContext);
  if (!ctx) {
    return { enabled: false, toggle: () => undefined };
  }
  return ctx;
}

export default function DyslexiaProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);

  useLayoutEffect(() => {
    const on = loadDyslexiaMode();
    setEnabled(on);
    applyDyslexiaModeClass(on);
  }, []);

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current;
      applyDyslexiaModeClass(next);
      saveDyslexiaMode(next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle]);

  return <DyslexiaContext.Provider value={value}>{children}</DyslexiaContext.Provider>;
}

export function DyslexiaNavButton() {
  const { enabled, toggle } = useDyslexiaMode();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn off dyslexia friendly reading" : "Turn on dyslexia friendly reading"}
      className={`hidden md:inline-flex items-center gap-1 text-xs font-medium ${
        enabled ? "text-gold-800" : "text-slate-600 hover:text-cloud-dusk"
      }`}
    >
      <Type className="w-3.5 h-3.5" aria-hidden />
      <span className="hidden lg:inline">Easy read</span>
    </button>
  );
}

export function DyslexiaMenuButton({ onDone }: { onDone?: () => void }) {
  const { enabled, toggle } = useDyslexiaMode();
  return (
    <button
      type="button"
      onClick={() => {
        toggle();
        onDone?.();
      }}
      aria-pressed={enabled}
      className="px-3 py-2.5 text-slate-700 font-medium text-sm text-left"
    >
      {enabled ? "Easy read on" : "Easy read"}
    </button>
  );
}
