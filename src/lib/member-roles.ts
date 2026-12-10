import type { MemberRole } from "@/types/database";

/** Production industry crew categories — expanded set aligned with common directory buckets (see ProductionHUB). */
export const PRODUCTIONHUB_DIRECTORY_URL = "https://www.productionhub.com/directory";

export const MEMBER_ROLE_OPTIONS: { value: MemberRole; label: string }[] = [
  { value: "director", label: "Director" },
  { value: "producer", label: "Producer" },
  { value: "cinematographer", label: "Cinematographer / DP" },
  { value: "editor", label: "Editor" },
  { value: "sound", label: "Sound" },
  { value: "production_designer", label: "Production designer" },
  { value: "writer", label: "Writer / screenwriter" },
  { value: "hair_makeup", label: "Hair & makeup (HMU)" },
  { value: "actor", label: "Actor / performer" },
  { value: "other", label: "Other crew role" },
];

export function formatRoleLabel(role: string): string {
  const found = MEMBER_ROLE_OPTIONS.find((o) => o.value === role);
  if (found) return found.label;
  return role.replace(/_/g, " ");
}
