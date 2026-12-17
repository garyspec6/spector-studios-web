export const DISABLED_IDENTITY = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "prefer_not", label: "Prefer not to answer" },
] as const;

export const DISABILITY_KINDS = [
  { value: "mobility", label: "Mobility" },
  { value: "vision", label: "Vision" },
  { value: "hearing", label: "Hearing" },
  { value: "speech", label: "Speech or Communication" },
  { value: "cognitive", label: "Cognitive or Learning" },
  { value: "mental_health", label: "Mental Health" },
  { value: "chronic_illness", label: "Chronic Illness or Pain" },
  { value: "neurodivergent", label: "Neurodivergent" },
  { value: "other", label: "Other" },
  { value: "prefer_not", label: "Prefer not to answer" },
] as const;

export const ACCESSIBILITY_NEEDS = [
  { value: "captions", label: "Captions or Transcripts" },
  { value: "sign_language", label: "Sign Language Interpretation" },
  { value: "audio_description", label: "Audio Description" },
  { value: "step_free", label: "Step Free Access" },
  { value: "rest_breaks", label: "Rest Breaks or Seating" },
  { value: "quiet_space", label: "Quiet or Low Sensory Space" },
  { value: "large_print", label: "Large Print or Screen Reader Materials" },
  { value: "flexible_schedule", label: "Flexible Schedule" },
  { value: "support_person", label: "Support Person Welcome" },
  { value: "none", label: "No Specific Needs" },
  { value: "other", label: "Other" },
  { value: "prefer_not", label: "Prefer not to answer" },
] as const;

export type DisabledIdentity = (typeof DISABLED_IDENTITY)[number]["value"];
export type DisabilityKind = (typeof DISABILITY_KINDS)[number]["value"];
export type AccessibilityNeed = (typeof ACCESSIBILITY_NEEDS)[number]["value"];

export type DisabilityAccessAnswers = {
  identifies_as_disabled: DisabledIdentity | "";
  disability_kinds: DisabilityKind[];
  disability_other: string;
  show_disability: boolean;
  accessibility_needs: AccessibilityNeed[];
  accessibility_other: string;
  show_accessibility_needs: boolean;
};

export const DEFAULT_DISABILITY_ACCESS: DisabilityAccessAnswers = {
  identifies_as_disabled: "",
  disability_kinds: [],
  disability_other: "",
  show_disability: false,
  accessibility_needs: [],
  accessibility_other: "",
  show_accessibility_needs: false,
};

export const DISABILITY_ACCESS_CONSENT =
  "We collect this so we can plan accessible training and production. Showing any of it on your public profile is optional and off by default. Prefer not to answer is a full answer.";

export const DISABILITY_ACCESS_SAVE_KEYS = [
  "identifies_as_disabled",
  "disability_kinds",
  "disability_other",
  "show_disability",
  "accessibility_needs",
  "accessibility_other",
  "show_accessibility_needs",
] as const;

const IDENTITY_SET = new Set<string>(DISABLED_IDENTITY.map((o) => o.value));
const KIND_SET = new Set<string>(DISABILITY_KINDS.map((o) => o.value));
const NEED_SET = new Set<string>(ACCESSIBILITY_NEEDS.map((o) => o.value));

function asBool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function parseList<T extends string>(value: unknown, allowed: Set<string>): T[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",").map((item) => item.trim())
      : [];
  return raw.filter((item): item is T => typeof item === "string" && allowed.has(item));
}

export function parseDisabilityKinds(value: unknown): DisabilityKind[] {
  return parseList<DisabilityKind>(value, KIND_SET);
}

export function parseAccessibilityNeeds(value: unknown): AccessibilityNeed[] {
  return parseList<AccessibilityNeed>(value, NEED_SET);
}

export function disabilityAccessFromUnknown(
  row: Record<string, unknown> | null | undefined
): DisabilityAccessAnswers {
  const identity =
    typeof row?.identifies_as_disabled === "string" && IDENTITY_SET.has(row.identifies_as_disabled)
      ? (row.identifies_as_disabled as DisabledIdentity)
      : "";
  return {
    identifies_as_disabled: identity,
    disability_kinds: parseDisabilityKinds(row?.disability_kinds),
    disability_other: typeof row?.disability_other === "string" ? row.disability_other : "",
    show_disability: asBool(row?.show_disability),
    accessibility_needs: parseAccessibilityNeeds(row?.accessibility_needs),
    accessibility_other: typeof row?.accessibility_other === "string" ? row.accessibility_other : "",
    show_accessibility_needs: asBool(row?.show_accessibility_needs),
  };
}

export function disabilityAccessComplete(answers: DisabilityAccessAnswers): boolean {
  return validateDisabilityAccess(answers) === null;
}

export function validateDisabilityAccess(answers: DisabilityAccessAnswers): string | null {
  if (!answers.identifies_as_disabled) {
    return "Choose whether you identify as a person with a disability, or Prefer not to answer.";
  }
  if (answers.identifies_as_disabled === "yes") {
    if (answers.disability_kinds.length === 0) {
      return "Choose at least one kind of disability, or Prefer not to answer.";
    }
    if (answers.disability_kinds.includes("other") && answers.disability_other.trim().length < 1) {
      return "Add a short description for Other disability.";
    }
  }
  if (answers.accessibility_needs.length === 0) {
    return "Choose at least one accessibility need, No specific needs, or Prefer not to answer.";
  }
  if (answers.accessibility_needs.includes("other") && answers.accessibility_other.trim().length < 1) {
    return "Add a short description for Other accessibility needs.";
  }
  return null;
}

export function disabilityAccessPayload(answers: DisabilityAccessAnswers): Record<string, unknown> {
  const identifyYes = answers.identifies_as_disabled === "yes";
  const kinds = answers.disability_kinds.includes("prefer_not")
    ? (["prefer_not"] as DisabilityKind[])
    : answers.disability_kinds;
  const needs = answers.accessibility_needs.includes("prefer_not")
    ? (["prefer_not"] as AccessibilityNeed[])
    : answers.accessibility_needs.includes("none")
      ? (["none"] as AccessibilityNeed[])
      : answers.accessibility_needs;
  return {
    identifies_as_disabled: answers.identifies_as_disabled || null,
    disability_kinds: identifyYes ? kinds : [],
    disability_other: identifyYes && kinds.includes("other") ? answers.disability_other.trim() || null : null,
    show_disability: answers.show_disability,
    accessibility_needs: needs,
    accessibility_other: needs.includes("other") ? answers.accessibility_other.trim() || null : null,
    show_accessibility_needs: answers.show_accessibility_needs,
  };
}

export function labelsForDisabilityKinds(values: unknown, other?: string | null): string[] {
  return parseDisabilityKinds(values).map((value) => {
    if (value === "other" && other?.trim()) return other.trim();
    return DISABILITY_KINDS.find((option) => option.value === value)?.label || value;
  });
}

export function labelsForAccessibilityNeeds(values: unknown, other?: string | null): string[] {
  return parseAccessibilityNeeds(values).map((value) => {
    if (value === "other" && other?.trim()) return other.trim();
    return ACCESSIBILITY_NEEDS.find((option) => option.value === value)?.label || value;
  });
}

export function labelForDisabledIdentity(value: string | null | undefined): string | null {
  return DISABLED_IDENTITY.find((option) => option.value === value)?.label ?? null;
}
