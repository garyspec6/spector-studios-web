export const DEFAULT_VISIBILITY = {
  show_in_directory: true,
  show_name: true,
  show_role: true,
  show_email: false,
  show_phone: false,
  show_location: false,
  show_portfolio: false,
  show_social: false,
  show_bio: true,
  show_availability: false,
  show_photos: true,
  show_points: true,
  show_hours: true,
  show_workshops: true,
  show_partner: true,
  show_donor: true,
} as const;

export type VisibilityKey = Exclude<keyof typeof DEFAULT_VISIBILITY, "show_in_directory">;

export type ProfileVisibility = {
  [K in keyof typeof DEFAULT_VISIBILITY]: boolean;
};

export const VISIBILITY_SAVE_KEYS = [
  "show_in_directory",
  "show_name",
  "show_role",
  "show_email",
  "show_phone",
  "show_location",
  "show_portfolio",
  "show_social",
  "show_bio",
  "show_availability",
  "show_photos",
  "show_points",
  "show_hours",
  "show_workshops",
  "show_partner",
  "show_donor",
  "social_url",
  "availability",
] as const;

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function directoryShown(value: boolean | null | undefined, fallback = true): boolean {
  return flag(value, fallback);
}

/**
 * Hide only when the member explicitly turned the flag off.
 * Missing flags mean get_public_profiles already stripped hidden values.
 */
export function directoryAllows(value: boolean | null | undefined): boolean {
  return value !== false;
}

export function directoryPhone(profile: {
  phone?: string | null;
  show_phone?: boolean;
}): string | null {
  if (!profile.phone) return null;
  if (!directoryAllows(profile.show_phone)) return null;
  return profile.phone;
}

export function listedInDirectory(profile: { show_in_directory?: boolean | null }): boolean {
  return profile.show_in_directory !== false;
}

export function stripHiddenPhone<T extends { phone?: string | null; show_phone?: boolean }>(row: T): T {
  if (directoryAllows(row.show_phone)) return row;
  return { ...row, phone: null };
}

export function applyDirectoryVisibility<T extends Record<string, unknown>>(row: T): T {
  const next: Record<string, unknown> = { ...row };
  if (!directoryAllows(row.show_name as boolean | undefined)) next.full_name = null;
  if (!directoryAllows(row.show_role as boolean | undefined)) next.role = null;
  if (!directoryAllows(row.show_email as boolean | undefined)) next.email = null;
  if (!directoryAllows(row.show_phone as boolean | undefined)) next.phone = null;
  if (!directoryAllows(row.show_location as boolean | undefined)) next.location = null;
  if (!directoryAllows(row.show_portfolio as boolean | undefined)) next.demo_reel_url = null;
  if (!directoryAllows(row.show_social as boolean | undefined)) next.social_url = null;
  if (!directoryAllows(row.show_bio as boolean | undefined)) next.bio = null;
  if (!directoryAllows(row.show_availability as boolean | undefined)) next.availability = null;
  if (!directoryAllows(row.show_points as boolean | undefined)) next.points = 0;
  if (!directoryAllows(row.show_hours as boolean | undefined)) next.total_verified_hours = 0;
  if (!directoryAllows(row.show_partner as boolean | undefined)) next.is_partner = false;
  if (!directoryAllows(row.show_donor as boolean | undefined)) next.is_donor = false;
  return next as T;
}

export function visibilityFromUnknown(row: Record<string, unknown> | null | undefined): ProfileVisibility {
  const bool = (key: keyof ProfileVisibility) => flag(row?.[key], DEFAULT_VISIBILITY[key]);
  return {
    show_in_directory: bool("show_in_directory"),
    show_name: bool("show_name"),
    show_role: bool("show_role"),
    show_email: bool("show_email"),
    show_phone: bool("show_phone"),
    show_location: bool("show_location"),
    show_portfolio: bool("show_portfolio"),
    show_social: bool("show_social"),
    show_bio: bool("show_bio"),
    show_availability: bool("show_availability"),
    show_photos: bool("show_photos"),
    show_points: bool("show_points"),
    show_hours: bool("show_hours"),
    show_workshops: bool("show_workshops"),
    show_partner: bool("show_partner"),
    show_donor: bool("show_donor"),
  };
}
