"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { Pause, Play, Square, Volume2, X } from "lucide-react";
import {
  LISTEN_RATES,
  clearListenHighlight,
  extractPagePieces,
  extractSelectionPieces,
  loadListenPrefs,
  pickVoice,
  rangeForPiece,
  saveListenPrefs,
  setListenHighlight,
  speechSupported,
  type ListenPiece,
  type ListenPrefs,
} from "@/lib/listen";

type Status = "idle" | "playing" | "paused";

type ListenContextValue = {
  supported: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  status: Status;
};

const ListenContext = createContext<ListenContextValue | null>(null);

export function useListen(): ListenContextValue {
  const ctx = useContext(ListenContext);
  if (!ctx) {
    return {
      supported: false,
      open: false,
      setOpen: () => undefined,
      status: "idle",
    };
  }
  return ctx;
}

export default function ListenProvider({ children }: { children: React.ReactNode }) {
  const [supported, setSupported] = useState(false);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [prefs, setPrefs] = useState<ListenPrefs>({ rate: 1, voiceURI: "" });
  const [hasSelection, setHasSelection] = useState(false);
  const [hint, setHint] = useState("");
  const skipSaveRef = useRef(true);
  const pathname = usePathname();

  const queueRef = useRef<ListenPiece[]>([]);
  const spansRef = useRef<{ node: Text; start: number; end: number }[]>([]);
  const fallbackRangeRef = useRef<Range | null>(null);
  const indexRef = useRef(0);
  const statusRef = useRef<Status>("idle");
  const prefsRef = useRef(prefs);
  const hardPauseRef = useRef(false);
  const genRef = useRef(0);

  useEffect(() => {
    setSupported(speechSupported());
    setPrefs(loadListenPrefs());
  }, []);

  useEffect(() => {
    prefsRef.current = prefs;
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }
    saveListenPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const refreshVoices = useCallback(() => {
    if (!speechSupported()) return;
    setVoices(window.speechSynthesis.getVoices());
  }, []);

  useEffect(() => {
    if (!supported) return;
    refreshVoices();
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", refreshVoices);
  }, [supported, refreshVoices]);

  const stop = useCallback(() => {
    genRef.current += 1;
    hardPauseRef.current = false;
    indexRef.current = 0;
    queueRef.current = [];
    fallbackRangeRef.current = null;
    if (speechSupported()) window.speechSynthesis.cancel();
    clearListenHighlight();
    setStatus("idle");
  }, []);

  useEffect(() => {
    stop();
  }, [pathname, stop]);

  useEffect(() => {
    const onSelect = () => {
      const sel = window.getSelection();
      setHasSelection(Boolean(sel && !sel.isCollapsed && sel.toString().trim()));
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
  }, []);

  const speakFrom = useCallback((index: number) => {
    if (!speechSupported()) return;
    const gen = genRef.current;
    const queue = queueRef.current;
    if (index >= queue.length) {
      stop();
      return;
    }
    indexRef.current = index;
    const piece = queue[index];
    const utterance = new SpeechSynthesisUtterance(piece.text);
    utterance.rate = prefsRef.current.rate;
    const voice = pickVoice(window.speechSynthesis.getVoices(), prefsRef.current.voiceURI);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "en-CA";
    }
    utterance.onstart = () => {
      if (gen !== genRef.current) return;
      const range = rangeForPiece(spansRef.current, piece, fallbackRangeRef.current);
      setListenHighlight(range);
    };
    utterance.onend = () => {
      if (gen !== genRef.current) return;
      if (statusRef.current !== "playing") return;
      if (hardPauseRef.current) return;
      speakFrom(index + 1);
    };
    utterance.onerror = (event) => {
      if (gen !== genRef.current) return;
      if (event.error === "interrupted" || event.error === "canceled") return;
      if (statusRef.current !== "playing") return;
      speakFrom(index + 1);
    };
    window.speechSynthesis.speak(utterance);
  }, [stop]);

  const playPieces = useCallback(
    (pieces: ListenPiece[], spans: { node: Text; start: number; end: number }[], fallback: Range | null) => {
      if (!pieces.length) {
        setHint("Nothing to read here.");
        return;
      }
      setHint("");
      genRef.current += 1;
      window.speechSynthesis.cancel();
      hardPauseRef.current = false;
      queueRef.current = pieces;
      spansRef.current = spans;
      fallbackRangeRef.current = fallback;
      indexRef.current = 0;
      setStatus("playing");
      statusRef.current = "playing";
      speakFrom(0);
    },
    [speakFrom]
  );

  useEffect(() => {
    if (statusRef.current !== "playing") return;
    if (!speechSupported()) return;
    genRef.current += 1;
    window.speechSynthesis.cancel();
    speakFrom(indexRef.current);
  }, [prefs.rate, prefs.voiceURI, speakFrom]);

  const playPage = useCallback(() => {
    const { pieces, spans } = extractPagePieces();
    playPieces(pieces, spans, null);
  }, [playPieces]);

  const playSelection = useCallback(() => {
    const extracted = extractSelectionPieces();
    if (!extracted) return;
    playPieces(extracted.pieces, extracted.spans, extracted.range);
  }, [playPieces]);

  const pauseOrResume = useCallback(() => {
    if (!speechSupported()) return;
    if (statusRef.current === "playing") {
      window.speechSynthesis.pause();
      window.setTimeout(() => {
        if (statusRef.current !== "playing") return;
        if (window.speechSynthesis.paused) {
          setStatus("paused");
          return;
        }
        hardPauseRef.current = true;
        genRef.current += 1;
        window.speechSynthesis.cancel();
        setStatus("paused");
      }, 60);
      return;
    }
    if (statusRef.current === "paused") {
      setStatus("playing");
      if (hardPauseRef.current) {
        hardPauseRef.current = false;
        speakFrom(indexRef.current);
        return;
      }
      window.speechSynthesis.resume();
    }
  }, [speakFrom]);

  const value = useMemo(
    () => ({ supported, open, setOpen, status }),
    [supported, open, status]
  );

  return (
    <ListenContext.Provider value={value}>
      {children}
      <ListenChrome
        supported={supported}
        open={open}
        setOpen={setOpen}
        status={status}
        voices={voices}
        prefs={prefs}
        setPrefs={setPrefs}
        hasSelection={hasSelection}
        hint={hint}
        onPlayPage={playPage}
        onPlaySelection={playSelection}
        onPauseResume={pauseOrResume}
        onStop={stop}
      />
    </ListenContext.Provider>
  );
}

function ListenChrome({
  supported,
  open,
  setOpen,
  status,
  voices,
  prefs,
  setPrefs,
  hasSelection,
  hint,
  onPlayPage,
  onPlaySelection,
  onPauseResume,
  onStop,
}: {
  supported: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  status: Status;
  voices: SpeechSynthesisVoice[];
  prefs: ListenPrefs;
  setPrefs: (prefs: ListenPrefs) => void;
  hasSelection: boolean;
  hint: string;
  onPlayPage: () => void;
  onPlaySelection: () => void;
  onPauseResume: () => void;
  onStop: () => void;
}) {
  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const voiceList = englishVoices.length ? englishVoices : voices;
  const playing = status === "playing";

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <div data-listen-ignore="true" className="pointer-events-none">
      <button
        type="button"
        className="pointer-events-auto fixed bottom-4 right-4 z-[60] md:hidden inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold px-4 py-2.5 shadow-lg shadow-gold-900/20"
        aria-label={open ? "Hide listen controls" : "Listen to this page"}
        aria-expanded={open}
        aria-pressed={open}
        aria-controls="listen-panel"
        onClick={() => setOpen(!open)}
      >
        <Volume2 className="w-4 h-4" aria-hidden />
        Listen
      </button>

      {open && (
        <div
          id="listen-panel"
          role="region"
          aria-label="Listen controls"
          className="pointer-events-auto fixed bottom-20 right-4 md:bottom-4 z-[60] w-[min(calc(100vw-2rem),22rem)] rounded-2xl border border-slate-200 bg-white/95 shadow-xl shadow-cloud-dusk/10 p-4"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <p className="font-semibold text-cloud-dusk">Listen</p>
            <button
              type="button"
              className="p-1 rounded-md text-slate-500 hover:bg-slate-100"
              aria-label="Close listen controls"
              onClick={() => setOpen(false)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!supported ? (
            <p className="text-sm text-slate-600 leading-relaxed">
              Listen is not available in this browser. Try the latest Chrome, Edge, or Safari.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onPlayPage}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700"
                >
                  <Play className="w-4 h-4" aria-hidden />
                  This page
                </button>
                <button
                  type="button"
                  onClick={onPlaySelection}
                  disabled={!hasSelection}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                >
                  Selection
                </button>
                <button
                  type="button"
                  onClick={onPauseResume}
                  disabled={status === "idle"}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                  aria-label={playing ? "Pause listening" : "Resume listening"}
                >
                  {playing ? <Pause className="w-4 h-4" aria-hidden /> : <Play className="w-4 h-4" aria-hidden />}
                  {playing ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  onClick={onStop}
                  disabled={status === "idle"}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                  aria-label="Stop listening"
                >
                  <Square className="w-4 h-4" aria-hidden />
                  Stop
                </button>
              </div>
              <p className="sr-only" aria-live="polite">
                {status === "playing" ? "Listening" : status === "paused" ? "Paused" : "Stopped"}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                {hint ||
                  (hasSelection
                    ? "Selection is ready. Page reading skips menus and hidden items."
                    : "Select text to listen to a section. Page reading skips menus and hidden items.")}
              </p>
              <label className="block text-sm mt-3">
                <span className="font-medium text-slate-700">Speed</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  value={String(prefs.rate)}
                  aria-label="Listening speed"
                  onChange={(e) => setPrefs({ ...prefs, rate: Number(e.target.value) })}
                >
                  {LISTEN_RATES.map((rate) => (
                    <option key={rate.value} value={rate.value}>
                      {rate.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm mt-3">
                <span className="font-medium text-slate-700">Voice</span>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  value={prefs.voiceURI}
                  aria-label="Listening voice"
                  onChange={(e) => setPrefs({ ...prefs, voiceURI: e.target.value })}
                >
                  <option value="">Browser default</option>
                  {voiceList.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function ListenNavButton() {
  const { open, setOpen, status } = useListen();
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      aria-expanded={open}
      aria-pressed={open}
      aria-controls="listen-panel"
      aria-label={open ? "Hide listen controls" : "Listen to this page"}
      className="hidden md:inline-flex items-center gap-1 text-slate-600 hover:text-cloud-dusk text-xs font-medium"
    >
      <Volume2 className="w-3.5 h-3.5" aria-hidden />
      <span className="hidden lg:inline">{status === "playing" ? "Listening" : "Listen"}</span>
    </button>
  );
}
