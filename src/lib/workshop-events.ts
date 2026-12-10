export type WorkshopEvent = {
  id: string;
  title: string;
  /** Calendar day as YYYY-MM-DD (local, no timezone). */
  date: string;
  endDate?: string;
  location?: string;
  href?: string;
};

/**
 * Upcoming workshop dates for the public calendar.
 * Leave empty until a date is confirmed. Do not add sample dates.
 *
 * To schedule a session later, either:
 * 1. Add an object here, or
 * 2. Insert a row into public.workshop_events (see supabase/workshop-events-setup.sql).
 */
export const WORKSHOP_EVENTS: WorkshopEvent[] = [];

export function eventFallsOnDay(event: WorkshopEvent, ymd: string): boolean {
  const end = event.endDate && event.endDate > event.date ? event.endDate : event.date;
  return ymd >= event.date && ymd <= end;
}

export function eventsOnDay(events: WorkshopEvent[], ymd: string): WorkshopEvent[] {
  return events.filter((event) => eventFallsOnDay(event, ymd));
}

export function toYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
