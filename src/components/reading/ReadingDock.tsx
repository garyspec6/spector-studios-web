"use client";

import { useLayoutEffect, useState } from "react";
import { ChevronDown, Type, Volume2 } from "lucide-react";
import { useDyslexiaMode } from "@/components/dyslexia/DyslexiaMode";
import { useListen } from "@/components/listen/ListenControl";
import { loadReadingDockCollapsed, saveReadingDockCollapsed } from "@/lib/reading-dock";

export default function ReadingDock() {
  const { enabled, toggle } = useDyslexiaMode();
  const { open, setOpen, status } = useListen();
  const [collapsed, setCollapsed] = useState(false);

  useLayoutEffect(() => {
    setCollapsed(loadReadingDockCollapsed());
  }, []);

  function setCollapsedAndSave(next: boolean) {
    setCollapsed(next);
    saveReadingDockCollapsed(next);
  }

  const listening = status === "playing";

  return (
    <div
      data-listen-ignore="true"
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2"
    >
      {collapsed ? (
        <button
          type="button"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-gold-900/20"
          aria-expanded={false}
          aria-label="Show Easy Read and Listen"
          onClick={() => setCollapsedAndSave(false)}
        >
          <Type className="w-4 h-4" aria-hidden />
          <Volume2 className="w-4 h-4" aria-hidden />
          Easy Read and Listen
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={enabled}
            aria-label={
              enabled ? "Turn off dyslexia friendly reading" : "Turn on dyslexia friendly reading"
            }
            className={`pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-lg ${
              enabled
                ? "bg-gradient-to-r from-gold-500 to-gold-600 text-white shadow-gold-900/20"
                : "bg-white/95 text-cloud-dusk border border-slate-200 shadow-cloud-dusk/10"
            }`}
          >
            <Type className="w-4 h-4" aria-hidden />
            Easy Read
          </button>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-pressed={open || listening}
            aria-controls="listen-panel"
            aria-label={open ? "Hide listen controls" : "Listen to this page"}
            className={`pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-lg ${
              open || listening
                ? "bg-gradient-to-r from-gold-500 to-gold-600 text-white shadow-gold-900/20"
                : "bg-white/95 text-cloud-dusk border border-slate-200 shadow-cloud-dusk/10"
            }`}
          >
            <Volume2 className="w-4 h-4" aria-hidden />
            {listening ? "Listening" : "Listen"}
          </button>
          <button
            type="button"
            onClick={() => setCollapsedAndSave(true)}
            aria-label="Hide Easy Read and Listen"
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-white/95 text-slate-600 text-xs font-medium px-3 py-1.5 border border-slate-200 shadow-md shadow-cloud-dusk/10"
          >
            <ChevronDown className="w-3.5 h-3.5" aria-hidden />
            Hide
          </button>
        </>
      )}
    </div>
  );
}
