import type { MemberRole } from "@/types/database";

/** Production industry crew and cast categories, aligned with the website spec and common directory buckets. */
export const PRODUCTIONHUB_DIRECTORY_URL = "https://www.productionhub.com/directory";

export const MEMBER_ROLE_OPTIONS: { value: MemberRole; label: string }[] = [
  { value: "first_ad", label: "1st Assistant Director" },
  { value: "actor", label: "Actor / Cast" },
  { value: "cinematographer", label: "Cinematographer / DP" },
  { value: "director", label: "Director" },
  { value: "editor", label: "Editor" },
  { value: "hair_makeup", label: "Hair and Makeup (HMU)" },
  { value: "other", label: "Other Crew Role" },
  { value: "producer", label: "Producer" },
  { value: "production_designer", label: "Production Designer" },
  { value: "sound", label: "Sound" },
  { value: "writer", label: "Writer / Screenwriter" },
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

export function formatRoleLabel(role: string | null | undefined): string {
  if (!role) return "";
  const found = MEMBER_ROLE_OPTIONS.find((o) => o.value === role);
  if (found) return found.label;
  return role.replace(/_/g, " ");
}
