"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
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
