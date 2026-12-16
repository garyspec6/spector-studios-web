"use client";

import { FormEvent, KeyboardEvent as ReactKeyboardEvent, Suspense, useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { highlightParts, type SearchHit } from "@/lib/search";

function Highlighted({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightParts(text, query).map((part, index) =>
        part.match ? (
          <mark key={index} className="bg-gold-100 text-inherit rounded-sm">
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </>
  );
}

function SiteSearchInner({ variant }: { variant: "desktop" | "mobile" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") || "";
  const [value, setValue] = useState(urlQuery);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const inputId = useId();
  const wrapRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setValue(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const onSlash = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
      if (variant === "desktop" && window.matchMedia("(max-width: 767px)").matches) return;
      if (variant === "mobile" && window.matchMedia("(min-width: 768px)").matches) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onSlash);
    return () => window.removeEventListener("keydown", onSlash);
  }, [variant]);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setHits([]);
      setOpen(false);
      setActive(-1);
      return;
    }
    const handle = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=6`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { results?: SearchHit[] };
        setHits(data.results || []);
        setOpen(true);
        setActive(-1);
      } catch (error) {
        if ((error as { name?: string }).name === "AbortError") return;
        setHits([]);
      }
    }, 180);
    return () => {
      window.clearTimeout(handle);
      abortRef.current?.abort();
    };
  }, [value]);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  function goToHit(hit: SearchHit) {
    setOpen(false);
    router.push(hit.href);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (active >= 0 && hits[active]) {
      goToHit(hits[active]);
      return;
    }
    const q = value.trim();
    setOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (!open || hits.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % hits.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (current <= 0 ? hits.length - 1 : current - 1));
    }
  }

  const wide = variant === "mobile";

  return (
    <form
      ref={wrapRef}
      role="search"
      action="/search"
      method="get"
      onSubmit={onSubmit}
      className={`relative ${wide ? "w-full" : "w-full max-w-[13.5rem] lg:max-w-[16.5rem]"}`}
    >
      <label htmlFor={inputId} className="sr-only">
        Search the site
      </label>
      <Search
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400"
        aria-hidden
      />
      <input
        ref={inputRef}
        id={inputId}
        name="q"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onFocus={() => {
          if (hits.length) setOpen(true);
        }}
        onKeyDown={onKeyDown}
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Search"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={open && hits.length > 0}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        role="combobox"
        className={`w-full rounded-full border border-slate-200 bg-white/90 pl-8 pr-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:border-gold-400 ${
          wide ? "py-2 text-sm" : "py-1.5 text-xs"
        }`}
      />
      {open && hits.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 mt-1 max-h-80 overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-[70]"
        >
          {hits.map((hit, index) => (
            <li key={hit.id} role="option" id={`${listId}-${index}`} aria-selected={index === active}>
              <button
                type="button"
                className={`w-full text-left px-3 py-2 ${index === active ? "bg-gold-50" : "hover:bg-slate-50"}`}
                onMouseEnter={() => setActive(index)}
                onClick={() => goToHit(hit)}
              >
                <span className="block text-xs font-semibold uppercase tracking-wide text-gold-800">
                  {hit.category}
                </span>
                <span className="block text-sm font-medium text-cloud-dusk">
                  <Highlighted text={hit.title} query={value} />
                </span>
              </button>
            </li>
          ))}
          <li className="border-t border-slate-100">
            <button
              type="submit"
              className="w-full text-left px-3 py-2 text-sm font-medium text-gold-800 hover:bg-slate-50"
            >
              See all results
            </button>
          </li>
        </ul>
      )}
    </form>
  );
}

export default function SiteSearch({ variant }: { variant: "desktop" | "mobile" }) {
  return (
    <Suspense
      fallback={
        <div
          className={
            variant === "mobile"
              ? "h-9 w-full rounded-full border border-slate-200 bg-white/90"
              : "h-8 w-full max-w-[13.5rem] rounded-full border border-slate-200 bg-white/90"
          }
          aria-hidden
        />
      }
    >
      <SiteSearchInner variant={variant} />
    </Suspense>
  );
}
