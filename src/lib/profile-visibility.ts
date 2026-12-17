export const DEFAULT_VISIBILITY = {
  show_in_directory: true,
  show_email: false,
  show_phone: false,
  show_location: false,
  show_portfolio: false,
  show_social: false,
  show_bio: true,
  show_availability: false,
} as const;

export type VisibilityKey = Exclude<keyof typeof DEFAULT_VISIBILITY, "show_in_directory">;

export type ProfileVisibility = {
  show_in_directory: boolean;
  show_email: boolean;
  show_phone: boolean;
  show_location: boolean;
  show_portfolio: boolean;
  show_social: boolean;
  show_bio: boolean;
  show_availability: boolean;
};

export const VISIBILITY_FIELDS: { key: VisibilityKey; label: string }[] = [
  { key: "show_email", label: "Email" },
  { key: "show_phone", label: "Phone" },
  { key: "show_location", label: "City" },
  { key: "show_portfolio", label: "Portfolio" },
  { key: "show_social", label: "Social Link" },
  { key: "show_bio", label: "Bio" },
  { key: "show_availability", label: "Availability" },
];

export const VISIBILITY_SAVE_KEYS = [
  "show_in_directory",
  "show_email",
  "show_phone",
  "show_location",
  "show_portfolio",
  "show_social",
  "show_bio",
  "show_availability",
  "social_url",
  "availability",
] as const;

export function directoryPhone(profile: {
  phone?: string | null;
  show_phone?: boolean;
}): string | null {
  if (!profile.phone) return null;
  if (profile.show_phone === false) return null;
  return profile.phone;
}

export function listedInDirectory(profile: { show_in_directory?: boolean | null }): boolean {
  return profile.show_in_directory !== false;
}

export function stripHiddenPhone<T extends { phone?: string | null; show_phone?: boolean }>(row: T): T {
  if (row.show_phone === true) return row;
  if (typeof row.show_phone === "boolean") return { ...row, phone: null };
  return row;
}

export function visibilityFromUnknown(row: Record<string, unknown> | null | undefined): ProfileVisibility {
  const bool = (key: keyof ProfileVisibility, fallback: boolean) => {
    const value = row?.[key];
    return typeof value === "boolean" ? value : fallback;
  };
  return {
    show_in_directory: bool("show_in_directory", DEFAULT_VISIBILITY.show_in_directory),
    show_email: bool("show_email", DEFAULT_VISIBILITY.show_email),
    show_phone: bool("show_phone", DEFAULT_VISIBILITY.show_phone),
    show_location: bool("show_location", DEFAULT_VISIBILITY.show_location),
    show_portfolio: bool("show_portfolio", DEFAULT_VISIBILITY.show_portfolio),
    show_social: bool("show_social", DEFAULT_VISIBILITY.show_social),
    show_bio: bool("show_bio", DEFAULT_VISIBILITY.show_bio),
    show_availability: bool("show_availability", DEFAULT_VISIBILITY.show_availability),
  };
}
