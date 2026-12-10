"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  WORKSHOP_EVENTS,
  eventsOnDay,
  toYmd,
  type WorkshopEvent,
} from "@/lib/workshop-events";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_SHORT = ["S", "M", "T", "W", "T", "F", "S"];

function startOfMonth(year: number, month: number) {
  return new Date(year, month, 1);
}

function buildGrid(year: number, month: number): Date[] {
  const first = startOfMonth(year, month);
  const startOffset = first.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);
  return Array.from({ length: 42 }, (_, i) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + i);
    return day;
  });
}

function monthLabel(year: number, month: number) {
  return new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric" }).format(
    new Date(year, month, 1)
  );
}

export default function WorkshopCalendar() {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const [cursor, setCursor] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [events, setEvents] = useState<WorkshopEvent[]>(WORKSHOP_EVENTS);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("workshop_events")
          .select("id, title, date, end_date, location, href")
          .order("date");
        if (error || !data || cancelled) return;
        const fromDb: WorkshopEvent[] = data.map((row) => ({
          id: String(row.id),
          title: row.title,
          date: String(row.date).slice(0, 10),
          endDate: row.end_date ? String(row.end_date).slice(0, 10) : undefined,
          location: row.location ?? undefined,
          href: row.href ?? undefined,
        }));
        const byId = new Map<string, WorkshopEvent>();
        [...WORKSHOP_EVENTS, ...fromDb].forEach((event) => byId.set(event.id, event));
        setEvents([...byId.values()]);
      } catch {
        /* Table may not exist yet; keep the typed list. */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const days = useMemo(
    () => buildGrid(cursor.year, cursor.month),
    [cursor.year, cursor.month]
  );
  const todayYmd = toYmd(today);
  const hasAnyEvents = events.length > 0;
  const monthEvents = events.filter((event) => {
    const start = event.date;
    const end = event.endDate && event.endDate > event.date ? event.endDate : event.date;
    const monthStart = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-01`;
    const monthEndDate = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const monthEnd = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-${String(monthEndDate).padStart(2, "0")}`;
    return start <= monthEnd && end >= monthStart;
  });

  function shiftMonth(delta: number) {
    setCursor((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <section aria-labelledby="workshop-calendar-heading" className="surface-card p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-6 h-6 text-gold-600 shrink-0" aria-hidden />
          <div>
            <h2 id="workshop-calendar-heading" className="gold-3d-solid text-2xl font-bold">
              Workshop calendar
            </h2>
            <p className="text-slate-600 text-sm mt-0.5">Upcoming in-person sessions.</p>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="p-2 rounded-lg border border-slate-200 bg-white text-cloud-dusk hover:border-gold-300 hover:bg-gold-50"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <p className="min-w-[10.5rem] text-center font-semibold text-cloud-dusk">
            {monthLabel(cursor.year, cursor.month)}
          </p>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="p-2 rounded-lg border border-slate-200 bg-white text-cloud-dusk hover:border-gold-300 hover:bg-gold-50"
            aria-label="Next month"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[18rem] grid grid-cols-7 gap-px rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
          {WEEKDAYS.map((label, i) => (
            <div
              key={label + i}
              className="bg-white/90 px-1 py-2 text-center text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              <span className="sm:hidden">{WEEKDAYS_SHORT[i]}</span>
              <span className="hidden sm:inline">{label}</span>
            </div>
          ))}
          {days.map((day) => {
            const ymd = toYmd(day);
            const inMonth = day.getMonth() === cursor.month;
            const isToday = ymd === todayYmd;
            const dayEvents = eventsOnDay(events, ymd);
            return (
              <div
                key={ymd}
                className={`min-h-[3.25rem] sm:min-h-[5.5rem] bg-white p-1 sm:p-1.5 ${
                  inMonth ? "" : "bg-slate-50/80"
                } ${isToday ? "ring-2 ring-inset ring-gold-400 bg-gold-50/70" : ""}`}
              >
                <p
                  className={`text-xs sm:text-sm font-medium tabular-nums ${
                    isToday
                      ? "text-gold-800"
                      : inMonth
                        ? "text-cloud-dusk"
                        : "text-slate-400"
                  }`}
                >
                  {day.getDate()}
                </p>
                <ul className="mt-0.5 space-y-0.5 hidden sm:block">
                  {dayEvents.slice(0, 2).map((event) => (
                    <li key={event.id}>
                      {event.href ? (
                        <Link
                          href={event.href}
                          className="block truncate rounded bg-gold-100 px-1 py-0.5 text-[10px] font-medium text-gold-900 hover:bg-gold-200"
                        >
                          {event.title}
                        </Link>
                      ) : (
                        <span className="block truncate rounded bg-gold-100 px-1 py-0.5 text-[10px] font-medium text-gold-900">
                          {event.title}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                {dayEvents.length > 0 && (
                  <div className="sm:hidden mt-1 flex justify-center" aria-hidden>
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {!hasAnyEvents ? (
        <p className="mt-5 text-center text-slate-600 rounded-xl border border-gold-200 bg-gold-50/80 px-4 py-4">
          No workshops scheduled yet. Check back soon.
        </p>
      ) : monthEvents.length === 0 ? (
        <p className="mt-5 text-center text-slate-600 text-sm">
          No workshops in {monthLabel(cursor.year, cursor.month)}. Use the arrows to see other months.
        </p>
      ) : (
        <ul className="mt-5 space-y-2 sm:hidden">
          {monthEvents.map((event) => (
            <li
              key={event.id}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <p className="font-medium text-cloud-dusk">{event.title}</p>
              <p className="text-slate-500 text-xs mt-0.5">
                {event.date}
                {event.endDate && event.endDate !== event.date ? ` to ${event.endDate}` : ""}
                {event.location ? ` · ${event.location}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
