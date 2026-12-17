export const AGE_BANDS = [
  { value: "under_18", label: "Under 18" },
  { value: "18_24", label: "18 to 24" },
  { value: "25_30", label: "25 to 30" },
  { value: "31_40", label: "31 to 40" },
  { value: "41_50", label: "41 to 50" },
  { value: "51_plus", label: "51 plus" },
  { value: "prefer_not", label: "Prefer not to specify" },
] as const;

export const ETHNICITY_OPTIONS = [
  { value: "indigenous", label: "Indigenous (First Nations, Inuit, Metis)" },
  { value: "black", label: "Black" },
  { value: "east_asian", label: "East Asian" },
  { value: "south_asian", label: "South Asian" },
  { value: "southeast_asian", label: "Southeast Asian" },
  { value: "mena", label: "Middle Eastern or North African" },
  { value: "latin_american", label: "Latin American" },
  { value: "white", label: "White" },
  { value: "other", label: "Other" },
  { value: "prefer_not", label: "Prefer not to specify" },
] as const;

export const GENDER_OPTIONS = [
  { value: "woman", label: "Woman" },
  { value: "man", label: "Man" },
  { value: "non_binary", label: "Non-binary" },
  { value: "other", label: "Other" },
  { value: "prefer_not", label: "Prefer not to specify" },
] as const;

export const YES_NO_PREFER = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "prefer_not", label: "Prefer not to specify" },
] as const;

export type AgeBand = (typeof AGE_BANDS)[number]["value"];
export type EthnicityOption = (typeof ETHNICITY_OPTIONS)[number]["value"];
export type GenderIdentity = (typeof GENDER_OPTIONS)[number]["value"];
export type YesNoPrefer = (typeof YES_NO_PREFER)[number]["value"];

export type DemographicsAnswers = {
  age_band: AgeBand | "";
  ethnicity_backgrounds: EthnicityOption[];
  ethnicity_other: string;
  gender_identity: GenderIdentity | "";
  gender_other: string;
  newcomer_status: YesNoPrefer | "";
  business_owner_status: YesNoPrefer | "";
  show_age_band: boolean;
  show_ethnicity: boolean;
  show_gender: boolean;
  show_newcomer: boolean;
  show_business_owner: boolean;
};

export const DEFAULT_DEMOGRAPHICS: DemographicsAnswers = {
  age_band: "",
  ethnicity_backgrounds: [],
  ethnicity_other: "",
  gender_identity: "",
  gender_other: "",
  newcomer_status: "",
  business_owner_status: "",
  show_age_band: false,
  show_ethnicity: false,
  show_gender: false,
  show_newcomer: false,
  show_business_owner: false,
};

export const DEMOGRAPHICS_CONSENT =
  "We collect this for anonymous program reporting (for example funder impact totals). Showing any of it on your public profile is optional and off by default.";

export const DEMOGRAPHICS_SAVE_KEYS = [
  "age_band",
  "ethnicity_backgrounds",
  "ethnicity_other",
  "gender_identity",
  "gender_other",
  "newcomer_status",
  "business_owner_status",
  "show_age_band",
  "show_ethnicity",
  "show_gender",
  "show_newcomer",
  "show_business_owner",
] as const;

const AGE_SET = new Set<string>(AGE_BANDS.map((o) => o.value));
const ETH_SET = new Set<string>(ETHNICITY_OPTIONS.map((o) => o.value));
const GENDER_SET = new Set<string>(GENDER_OPTIONS.map((o) => o.value));
const YNP_SET = new Set<string>(YES_NO_PREFER.map((o) => o.value));

function asBool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function parseEthnicityList(value: unknown): EthnicityOption[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",").map((s) => s.trim())
      : [];
  return raw.filter((item): item is EthnicityOption => typeof item === "string" && ETH_SET.has(item));
}

export function demographicsFromUnknown(row: Record<string, unknown> | null | undefined): DemographicsAnswers {
  const age = typeof row?.age_band === "string" && AGE_SET.has(row.age_band) ? (row.age_band as AgeBand) : "";
  const gender =
    typeof row?.gender_identity === "string" && GENDER_SET.has(row.gender_identity)
      ? (row.gender_identity as GenderIdentity)
      : "";
  const newcomer =
    typeof row?.newcomer_status === "string" && YNP_SET.has(row.newcomer_status)
      ? (row.newcomer_status as YesNoPrefer)
      : "";
  const owner =
    typeof row?.business_owner_status === "string" && YNP_SET.has(row.business_owner_status)
      ? (row.business_owner_status as YesNoPrefer)
      : "";
  return {
    age_band: age,
    ethnicity_backgrounds: parseEthnicityList(row?.ethnicity_backgrounds),
    ethnicity_other: typeof row?.ethnicity_other === "string" ? row.ethnicity_other : "",
    gender_identity: gender,
    gender_other: typeof row?.gender_other === "string" ? row.gender_other : "",
    newcomer_status: newcomer,
    business_owner_status: owner,
    show_age_band: asBool(row?.show_age_band),
    show_ethnicity: asBool(row?.show_ethnicity),
    show_gender: asBool(row?.show_gender),
    show_newcomer: asBool(row?.show_newcomer),
    show_business_owner: asBool(row?.show_business_owner),
  };
}

export function demographicsComplete(answers: DemographicsAnswers): boolean {
  return validateDemographics(answers) === null;
}

export function validateDemographics(answers: DemographicsAnswers): string | null {
  if (!answers.age_band) return "Choose an age band, or Prefer not to specify.";
  if (answers.ethnicity_backgrounds.length === 0) {
    return "Choose at least one ethnicity or background option, or Prefer not to specify.";
  }
  if (answers.ethnicity_backgrounds.includes("other") && answers.ethnicity_other.trim().length < 1) {
    return "Add a short description for Other ethnicity or background.";
  }
  if (!answers.gender_identity) return "Choose a gender option, or Prefer not to specify.";
  if (answers.gender_identity === "other" && answers.gender_other.trim().length < 1) {
    return "Add a short description for Other gender.";
  }
  if (!answers.newcomer_status) {
    return "Say whether you have lived in Canada under 5 years, or Prefer not to specify.";
  }
  if (!answers.business_owner_status) {
    return "Say whether you run your own small business or freelance work, or Prefer not to specify.";
  }
  return null;
}

export function demographicsPayload(answers: DemographicsAnswers): Record<string, unknown> {
  const ethnicity = answers.ethnicity_backgrounds.includes("prefer_not")
    ? (["prefer_not"] as EthnicityOption[])
    : answers.ethnicity_backgrounds;
  return {
    age_band: answers.age_band || null,
    ethnicity_backgrounds: ethnicity,
    ethnicity_other: ethnicity.includes("other") ? answers.ethnicity_other.trim() || null : null,
    gender_identity: answers.gender_identity || null,
    gender_other: answers.gender_identity === "other" ? answers.gender_other.trim() || null : null,
    newcomer_status: answers.newcomer_status || null,
    business_owner_status: answers.business_owner_status || null,
    show_age_band: answers.show_age_band,
    show_ethnicity: answers.show_ethnicity,
    show_gender: answers.show_gender,
    show_newcomer: answers.show_newcomer,
    show_business_owner: answers.show_business_owner,
  };
}

export function labelForAge(value: string | null | undefined): string | null {
  return AGE_BANDS.find((o) => o.value === value)?.label ?? null;
}

export function labelsForEthnicity(values: unknown, other?: string | null): string[] {
  const list = parseEthnicityList(values);
  return list.map((value) => {
    if (value === "other" && other?.trim()) return other.trim();
    return ETHNICITY_OPTIONS.find((o) => o.value === value)?.label || value;
  });
}

export function labelForGender(value: string | null | undefined, other?: string | null): string | null {
  if (value === "other" && other?.trim()) return other.trim();
  return GENDER_OPTIONS.find((o) => o.value === value)?.label ?? null;
}

export function labelForYesNoPrefer(value: string | null | undefined): string | null {
  return YES_NO_PREFER.find((o) => o.value === value)?.label ?? null;
}

export function isPublicYesFlag(value: string | null | undefined): boolean {
  return value === "yes";
}

export type ImpactMetrics = {
  total_members: number;
  unanswered: number;
  age: Record<string, number>;
  ethnicity: Record<string, number>;
  gender: Record<string, number>;
  newcomer: Record<string, number>;
  business_owner: Record<string, number>;
  identifies_as_disabled?: Record<string, number>;
  disability_kinds?: Record<string, number>;
  accessibility_needs?: Record<string, number>;
};
