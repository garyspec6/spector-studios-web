export const KNOWN_WORKSHOPS = ["Locked In", "YES AND..."] as const;

/** Public film/workshop info pages. Unknown titles must not become links. */
export const WORKSHOP_PUBLIC_PAGES: Record<string, string> = {
  "locked in": "/workshops/locked-in",
  "yes and": "/workshops/yes-and",
};

function normalizeWorkshopTitle(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[.…]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function workshopPublicHref(name: string): string | null {
  const key = normalizeWorkshopTitle(name);
  if (!key) return null;
  return WORKSHOP_PUBLIC_PAGES[key] ?? null;
}

export type WorkshopAttendanceStatus = "pending" | "approved" | "rejected";

export interface WorkshopAttendanceRow {
  id: string;
  profile_id: string;
  workshop_name: string;
  workshop_day: string;
  status: WorkshopAttendanceStatus;
  certificate_path: string | null;
  source: "claim" | "check_in";
  points_awarded?: boolean;
  created_at: string;
}

export function uniqueWorkshopNames(rows: { workshop_name: string }[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const row of rows) {
    const name = row.workshop_name.trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}
