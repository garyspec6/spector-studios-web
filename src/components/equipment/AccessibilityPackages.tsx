"use client";

import { useMemo, useState } from "react";
import { Camera, Clapperboard, Package, SlidersHorizontal, Users } from "lucide-react";
import {
  ACCESS_ITEMS,
  KITS,
  NEED_LABELS,
  itemsForKit,
  kitTotalLabel,
  type AccessItem,
  type KitId,
  type NeedId,
} from "@/lib/accessibility-packages";

type ViewId = "kits" | "need" | "hybrid" | "split";

const VIEWS: { id: ViewId; label: string; hint: string }[] = [
  { id: "kits", label: "Kits", hint: "Named packages by budget" },
  { id: "need", label: "By need", hint: "Sensory, mobility, camera…" },
  { id: "hybrid", label: "Hybrid", hint: "Kits first, then filter" },
  { id: "split", label: "Person vs set", hint: "Who it is for" },
];

const NEED_ORDER: NeedId[] = [
  "sensory",
  "mobility",
  "grip",
  "communication",
  "vision",
  "daily-living",
  "camera",
];

function ItemCard({ item }: { item: AccessItem }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 h-full flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h4 className="font-semibold text-cloud-dusk text-sm leading-snug">{item.name}</h4>
        <p className="shrink-0 text-gold-800 text-sm font-semibold">{item.priceLabel}</p>
      </div>
      <p className="text-slate-600 text-sm leading-relaxed flex-1">{item.notes}</p>
      <p className="text-slate-500 text-xs mt-3">
        {item.sourceUrl ? (
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-700 hover:text-gold-800 font-medium"
          >
            {item.source}
          </a>
        ) : (
          item.source
        )}
        {item.contact ? ` · ${item.contact}` : ""}
      </p>
      <ul className="flex flex-wrap gap-1 mt-2">
        {item.needs.map((need) => (
          <li
            key={need}
            className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600"
          >
            {NEED_LABELS[need]}
          </li>
        ))}
      </ul>
    </article>
  );
}

function KitCard({
  kitId,
  expanded,
  onToggle,
}: {
  kitId: KitId;
  expanded: boolean;
  onToggle: () => void;
}) {
  const kit = KITS.find((k) => k.id === kitId)!;
  const items = itemsForKit(kitId);
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <p className="text-gold-800 text-xs font-semibold tracking-[0.14em] uppercase mb-1">
        {kit.band}
      </p>
      <h3 className="text-cloud-dusk text-xl font-bold">{kit.name}</h3>
      <p className="text-slate-600 text-sm mt-2">{kit.blurb}</p>
      <p className="text-slate-500 text-sm mt-1">{kit.who}</p>
      <p className="text-gold-800 text-sm font-semibold mt-3">{kitTotalLabel(kitId)}</p>
      <button
        type="button"
        onClick={onToggle}
        className="mt-4 text-sm font-medium text-gold-800 hover:text-gold-900"
      >
        {expanded ? "Hide what’s inside" : `What’s inside (${items.length} items)`}
      </button>
      {expanded && (
        <ul className="mt-4 grid sm:grid-cols-2 gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function NeedFilters({
  active,
  onToggle,
}: {
  active: Set<NeedId>;
  onToggle: (need: NeedId) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {NEED_ORDER.map((need) => {
        const on = active.has(need);
        return (
          <button
            key={need}
            type="button"
            onClick={() => onToggle(need)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium border transition-colors ${
              on
                ? "bg-gold-500 text-white border-gold-500"
                : "bg-white text-slate-700 border-slate-200 hover:border-gold-300"
            }`}
          >
            {NEED_LABELS[need]}
          </button>
        );
      })}
    </div>
  );
}

export default function AccessibilityPackages() {
  const [view, setView] = useState<ViewId>("hybrid");
  const [openKits, setOpenKits] = useState<Set<KitId>>(new Set(["basics"]));
  const [needs, setNeeds] = useState<Set<NeedId>>(new Set());

  function toggleKit(id: KitId) {
    setOpenKits((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleNeed(need: NeedId) {
    setNeeds((prev) => {
      const next = new Set(prev);
      if (next.has(need)) next.delete(need);
      else next.add(need);
      return next;
    });
  }

  const filteredItems = useMemo(() => {
    if (needs.size === 0) return ACCESS_ITEMS;
    return ACCESS_ITEMS.filter((item) => item.needs.some((need) => needs.has(need)));
  }, [needs]);

  const matchingKits = useMemo(() => {
    if (needs.size === 0) return KITS;
    return KITS.filter((kit) =>
      itemsForKit(kit.id).some((item) => item.needs.some((need) => needs.has(need)))
    );
  }, [needs]);

  const byNeed = useMemo(() => {
    return NEED_ORDER.map((need) => ({
      need,
      items: ACCESS_ITEMS.filter((item) => item.needs.includes(need)),
    })).filter((group) => group.items.length > 0);
  }, []);

  const personItems = ACCESS_ITEMS.filter((item) => item.useFor === "person");
  const setItems = ACCESS_ITEMS.filter((item) => item.useFor === "set");

  return (
    <section className="surface-card p-6 sm:p-8 mb-10" aria-labelledby="access-packages-heading">
      <div className="flex items-start gap-3 mb-2">
        <Package className="w-6 h-6 text-gold-600 shrink-0 mt-0.5" />
        <div>
          <h2 id="access-packages-heading" className="text-xl sm:text-2xl font-semibold text-cloud-dusk">
            Accessibility equipment packages
          </h2>
          <p className="text-slate-600 text-sm mt-1 max-w-3xl">
            Kits we put together from Dollarama, Walmart, Adaptability Store, Amazon, and camera
            houses. Switch the layout to see which grouping is easiest to shop.
          </p>
        </div>
      </div>

      <div className="mt-5 mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Package layouts">
        {VIEWS.map((tab) => {
          const selected = view === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setView(tab.id)}
              className={`rounded-xl px-3 py-2 text-left border transition-colors min-w-[9.5rem] ${
                selected
                  ? "border-gold-400 bg-gold-50 shadow-sm"
                  : "border-slate-200 bg-white hover:border-gold-200"
              }`}
            >
              <span className="block text-sm font-semibold text-cloud-dusk">{tab.label}</span>
              <span className="block text-xs text-slate-500">{tab.hint}</span>
            </button>
          );
        })}
      </div>

      {view === "kits" && (
        <div className="grid md:grid-cols-2 gap-4">
          {KITS.map((kit) => (
            <KitCard
              key={kit.id}
              kitId={kit.id}
              expanded={openKits.has(kit.id)}
              onToggle={() => toggleKit(kit.id)}
            />
          ))}
        </div>
      )}

      {view === "need" && (
        <div className="space-y-8">
          {byNeed.map((group) => (
            <div key={group.need}>
              <h3 className="text-cloud-dusk font-semibold text-lg mb-3">{NEED_LABELS[group.need]}</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.items.map((item) => (
                  <ItemCard key={`${group.need}-${item.id}`} item={item} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "hybrid" && (
        <div>
          <div className="flex items-center gap-2 mb-3 text-slate-600 text-sm">
            <SlidersHorizontal className="w-4 h-4" />
            Filter kits and items by need. Leave empty to see everything.
          </div>
          <NeedFilters active={needs} onToggle={toggleNeed} />
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            {matchingKits.map((kit) => (
              <KitCard
                key={kit.id}
                kitId={kit.id}
                expanded={openKits.has(kit.id)}
                onToggle={() => toggleKit(kit.id)}
              />
            ))}
          </div>
          <h3 className="text-cloud-dusk font-semibold text-lg mt-10 mb-3">À la carte</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {view === "split" && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-gold-600" />
              <h3 className="text-cloud-dusk font-semibold text-lg">For the person</h3>
            </div>
            <p className="text-slate-600 text-sm mb-4">
              Communication, sensory, grip, dressing, drinking, reach.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {personItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Clapperboard className="w-5 h-5 text-gold-600" />
              <h3 className="text-cloud-dusk font-semibold text-lg">For the camera / set</h3>
            </div>
            <p className="text-slate-600 text-sm mb-4">
              Mounts, remotes, lights, support vests, accessible camera bodies.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {setItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="text-slate-500 text-xs mt-8 flex items-center gap-2">
        <Camera className="w-3.5 h-3.5 shrink-0" />
        Prices from the accessibility equipment spreadsheet. Confirm with the vendor before a shoot.
      </p>
    </section>
  );
}
