export type WorkshopEventLink = {
  href: string;
  label: string;
};

export type WorkshopEvent = {
  id: string;
  title: string;
  /** Calendar day as YYYY-MM-DD (local, no timezone). */
  date: string;
  endDate?: string;
  /** Local start time as HH:mm (24h). */
  startTime?: string;
  /** Local end time as HH:mm (24h). */
  endTime?: string;
  location?: string;
  href?: string;
  /** Compact label for calendar cells. */
  shortTitle?: string;
  description?: string;
  signupStatus?: string;
  week?: number;
  links?: WorkshopEventLink[];
};

export const GST_HST_REGISTER_URL =
  "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/when-register-charge.html";

/** One-time signup price per listed workshop (CAD). */
export const WORKSHOP_PRICE_CAD = 10;

/** Paid spots per workshop. */
export const WORKSHOP_CAPACITY = 60;

export const WORKSHOP_START_TIME = "13:00";
export const WORKSHOP_END_TIME = "14:00";

/**
 * Upcoming workshop dates for the public calendar.
 * Typed list is the source of truth so /workshops works without SQL.
 * Extra rows in public.workshop_events (see supabase/workshop-events-setup.sql)
 * merge in by id when that table exists.
 *
 * Winter 2026: consecutive weekends alternating Saturday / Sunday, 1:00–2:00 PM local.
 */
export const WORKSHOP_EVENTS: WorkshopEvent[] = [
  {
    id: "winter-2026-week-1",
    week: 1,
    title: "Core: Money Survival Kit (Cohort 1)",
    shortTitle: "W1 Core",
    date: "2026-01-10",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Irregular-income budget, fixed vs irregular costs, first $500 emergency buffer, no-fee account comparison, TFSA basics, plus pre- and post-surveys.",
  },
  {
    id: "winter-2026-week-2",
    week: 2,
    title: "Get Paid Right: Rates, Invoices, Contracts & Taxes",
    shortTitle: "W2 Get paid",
    date: "2026-01-18",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Day rates, invoicing, deal memos and contract templates, expense tracking, the $30,000 GST/HST threshold, and tax savings.",
    links: [
      {
        href: GST_HST_REGISTER_URL,
        label: "When to register and charge GST/HST (Canada.ca)",
      },
    ],
  },
  {
    id: "winter-2026-week-3",
    week: 3,
    title: "Crew-Ready: Paid Set Work",
    shortTitle: "W3 Crew",
    date: "2026-01-24",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Crew hiring, set etiquette, accessibility training, verified hours, crew database, and paid placements.",
  },
  {
    id: "winter-2026-week-4",
    week: 4,
    title: "Client Work: Branded, Commercial & Event Video",
    shortTitle: "W4 Clients",
    date: "2026-02-01",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Packaging and pricing a small service, pitching local businesses, and scoping jobs profitably.",
  },
  {
    id: "winter-2026-week-5",
    week: 5,
    title: "Core: Money Survival Kit (Cohort 2 / Mid-Series Intake)",
    shortTitle: "W5 Core",
    date: "2026-02-07",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Second run of the Core session so new participants can join mid-series and complete the pre and post surveys.",
  },
  {
    id: "winter-2026-week-6",
    week: 6,
    title: "Build an Audience: Creator Income",
    shortTitle: "W6 Audience",
    date: "2026-02-15",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "YouTube and social monetization, planning a short episodic series, and tracking costs vs earnings.",
  },
  {
    id: "winter-2026-week-7",
    week: 7,
    title: "Online Drop-In: Office Hours & Mid-Point Check-In",
    shortTitle: "W7 Office hours",
    date: "2026-02-21",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    location: "Online",
    description:
      "Monday February 15 is Ontario Family Day and Reading Week for most universities. This lighter virtual check-in avoids a turnout dip and covers Cohort 1 progress, savings, and accounts opened.",
  },
  {
    id: "winter-2026-week-8",
    week: 8,
    title: "Script to Budget: Making a Film on a Budget",
    shortTitle: "W8 Budget",
    date: "2026-03-01",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Line budgets and cashflow, credit cards and loans vs self-funding, and avoiding film debt.",
  },
  {
    id: "winter-2026-week-9",
    week: 9,
    title: "Grants, Fellowships & Pitch Lab (Part 1: Funding & Budgets)",
    shortTitle: "W9 Grants",
    date: "2026-03-07",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Arts councils, Telefilm Talent to Watch, equity funds, and writing a grant budget.",
  },
  {
    id: "winter-2026-week-10",
    week: 10,
    title: "Grants, Fellowships & Pitch Lab (Part 2: Capstone Pitch Day & Wrap-Up)",
    shortTitle: "W10 Pitch day",
    date: "2026-03-15",
    startTime: WORKSHOP_START_TIME,
    endTime: WORKSHOP_END_TIME,
    description:
      "Panel pitches, plus a final follow-up survey for Cohorts 1 and 2.",
  },
];

export function workshopById(id: string): WorkshopEvent | undefined {
  return WORKSHOP_EVENTS.find((event) => event.id === id);
}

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

export function formatWorkshopDate(ymd: string): string {
  const [year, month, day] = ymd.split("-").map(Number);
  if (!year || !month || !day) return ymd;
  return new Intl.DateTimeFormat("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

/** Format HH:mm (24h) as a short local time label, e.g. "1:00 PM". */
export function formatWorkshopTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const date = new Date(2000, 0, 1, h, m);
  return new Intl.DateTimeFormat("en-CA", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatWorkshopTimeRange(event: WorkshopEvent): string | null {
  if (!event.startTime) return null;
  const start = formatWorkshopTime(event.startTime);
  if (!event.endTime) return start;
  return `${start} – ${formatWorkshopTime(event.endTime)}`;
}

export function monthCursorFromYmd(ymd: string): { year: number; month: number } | null {
  const [year, month] = ymd.split("-").map(Number);
  if (!year || !month) return null;
  return { year, month: month - 1 };
}

/** Drop curriculum numbers like "1. " from public titles. Keep Week N separately. */
export function displayWorkshopTitle(title: string): string {
  return title.replace(/^\s*\d+\.\s+/, "").trim();
}

export function workshopEventAnchorId(event: { id: string }): string {
  return `workshop-${event.id}`;
}

export function seriesDateRangeLabel(events: WorkshopEvent[] = WORKSHOP_EVENTS): string {
  if (events.length === 0) return "";
  const first = events[0];
  const last = events[events.length - 1];
  const start = formatWorkshopDate(first.date);
  const end = formatWorkshopDate(last.date);
  return start === end ? start : `${start} to ${end}`;
}
