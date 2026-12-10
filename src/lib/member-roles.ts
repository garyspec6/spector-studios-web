import type { MemberRole } from "@/types/database";

/** Production industry crew and cast categories, aligned with the website spec and common directory buckets. */
export const PRODUCTIONHUB_DIRECTORY_URL = "https://www.productionhub.com/directory";

export const MEMBER_ROLE_OPTIONS: { value: MemberRole; label: string }[] = [
  { value: "actor", label: "Actor / cast" },
  { value: "director", label: "Director" },
  { value: "first_ad", label: "1st assistant director" },
  { value: "producer", label: "Producer" },
  { value: "cinematographer", label: "Cinematographer / DP" },
  { value: "editor", label: "Editor" },
  { value: "writer", label: "Writer / screenwriter" },
  { value: "production_designer", label: "Production designer" },
  { value: "sound", label: "Sound" },
  { value: "hair_makeup", label: "Hair and makeup (HMU)" },
  { value: "other", label: "Other crew role" },
];

export const MEMBER_ROLE_GROUPS: { label: string; options: { value: MemberRole; label: string }[] }[] =
  [
    {
      label: "Cast",
      options: MEMBER_ROLE_OPTIONS.filter((o) => o.value === "actor"),
    },
    {
      label: "Crew",
      options: MEMBER_ROLE_OPTIONS.filter((o) => o.value !== "actor"),
    },
  ];

export function formatRoleLabel(role: string): string {
  const found = MEMBER_ROLE_OPTIONS.find((o) => o.value === role);
  if (found) return found.label;
  return role.replace(/_/g, " ");
}
