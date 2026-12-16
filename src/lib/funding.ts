export const FUNDING_TYPES = [
  { value: "grant", label: "Grant" },
  { value: "fund", label: "Fund" },
  { value: "tax_credit", label: "Tax Credit" },
  { value: "lab", label: "Lab" },
  { value: "residency", label: "Residency" },
] as const;

export const FUNDING_REGIONS = [
  { value: "national", label: "National" },
  { value: "ON", label: "Ontario" },
  { value: "BC", label: "British Columbia" },
  { value: "QC", label: "Quebec" },
  { value: "AB", label: "Alberta" },
  { value: "MB", label: "Manitoba" },
  { value: "SK", label: "Saskatchewan" },
  { value: "NS", label: "Nova Scotia" },
  { value: "NB", label: "New Brunswick" },
  { value: "NL", label: "Newfoundland and Labrador" },
  { value: "PE", label: "Prince Edward Island" },
  { value: "YT", label: "Yukon" },
  { value: "NT", label: "Northwest Territories" },
  { value: "NU", label: "Nunavut" },
] as const;

export const CAREER_STAGES = [
  { value: "all", label: "All Stages" },
  { value: "emerging", label: "Emerging" },
  { value: "mid", label: "Mid Career" },
  { value: "established", label: "Established" },
  { value: "student", label: "Student" },
] as const;

export const FUNDING_STATUSES = [
  { value: "open", label: "Open" },
  { value: "closing_soon", label: "Closing Soon" },
  { value: "upcoming", label: "Upcoming" },
  { value: "closed", label: "Closed" },
  { value: "rolling", label: "Rolling" },
] as const;

export const AMOUNT_BUCKETS = [
  { value: "any", label: "Any Amount", min: null, max: null },
  { value: "under_25k", label: "Under 25,000 CAD", min: 0, max: 24999 },
  { value: "25k_100k", label: "25,000 to 100,000 CAD", min: 25000, max: 100000 },
  { value: "100k_250k", label: "100,000 to 250,000 CAD", min: 100000, max: 250000 },
  { value: "over_250k", label: "Over 250,000 CAD", min: 250001, max: null },
] as const;

export const VERIFY_NOTE =
  "Amounts, dates, and rules change. Verify every detail with the funder before you apply.";

export type FundingType = (typeof FUNDING_TYPES)[number]["value"];
export type FundingRegion = (typeof FUNDING_REGIONS)[number]["value"];
export type CareerStage = (typeof CAREER_STAGES)[number]["value"];
export type FundingStatus = (typeof FUNDING_STATUSES)[number]["value"];

export type FundingOpportunity = {
  id: string;
  slug: string;
  title: string;
  funder: string;
  opportunity_type: FundingType;
  region: FundingRegion;
  career_stage: CareerStage;
  amount_min: number | null;
  amount_max: number | null;
  amount_label: string;
  opens_on: string | null;
  closes_on: string | null;
  description: string;
  eligibility: string;
  apply_url: string;
  source_url: string;
  logo_url: string | null;
  archived: boolean;
};

/** Local copies of official-site favicons (128px). Tiny or missing icons use initials instead. */
export const FUNDER_LOGO_PATHS: Record<string, string> = {
  "Canada Council for the Arts": "/funding-logos/canada-council.png",
  "Telefilm Canada": "/funding-logos/telefilm.png",
  "Canada Media Fund": "/funding-logos/cmf.png",
  "Ontario Creates": "/funding-logos/ontario-creates.png",
  "Creative BC": "/funding-logos/creative-bc.png",
  "National Film Board of Canada": "/funding-logos/nfb.png",
  "CBC/Radio-Canada": "/funding-logos/cbc.png",
  "Indigenous Screen Office": "/funding-logos/iso.png",
  "Canadian Heritage (CAVCO)": "/funding-logos/canada.png",
  "Canadian Film Centre": "/funding-logos/cfc.png",
};

export function funderInitials(name: string): string {
  const skip = new Set(["for", "the", "of", "and", "a", "an"]);
  const words = name
    .replace(/[()/,]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !skip.has(word.toLowerCase()));
  const letters = words.map((word) => word[0]).join("").replace(/[^A-Za-z0-9]/g, "");
  return (letters.slice(0, 3) || name.slice(0, 2)).toUpperCase();
}

export function resolveFunderLogoUrl(row: {
  funder: string;
  logo_url?: string | null;
}): string | null {
  const explicit = (row.logo_url || "").trim();
  if (explicit) return explicit;
  return FUNDER_LOGO_PATHS[row.funder] || null;
}

export function labelFor<T extends string>(
  options: readonly { value: T; label: string }[],
  value: string | null | undefined
): string {
  return options.find((o) => o.value === value)?.label || value || "";
}

export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | null | undefined): string {
  const date = parseIsoDate(value);
  if (!date) return "See funder";
  return date.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
}

export function computeStatus(row: FundingOpportunity, now = new Date()): FundingStatus {
  const opens = parseIsoDate(row.opens_on);
  const closes = parseIsoDate(row.closes_on);
  if (opens && opens > now) return "upcoming";
  if (closes && closes < now) return "closed";
  if (closes) {
    const days = (closes.getTime() - now.getTime()) / 86400000;
    if (days <= 21) return "closing_soon";
  }
  if (!opens && !closes) return "rolling";
  return "open";
}

export function deadlineCountdown(closesOn: string | null | undefined, now = new Date()): string | null {
  const closes = parseIsoDate(closesOn);
  if (!closes) return null;
  const days = Math.ceil((closes.getTime() - now.getTime()) / 86400000);
  if (days < 0) return "Deadline passed";
  if (days === 0) return "Closes today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

export function amountMatches(
  row: FundingOpportunity,
  bucket: (typeof AMOUNT_BUCKETS)[number]["value"]
): boolean {
  const spec = AMOUNT_BUCKETS.find((b) => b.value === bucket);
  if (!spec || spec.value === "any") return true;
  const min = row.amount_min;
  const max = row.amount_max;
  if (min == null && max == null) return false;
  const low = min ?? max ?? 0;
  const high = max ?? min ?? 0;
  if (spec.min != null && high < spec.min) return false;
  if (spec.max != null && low > spec.max) return false;
  return true;
}

export function sortOpportunities(
  rows: FundingOpportunity[],
  sort: "deadline" | "opening" | "amount" | "title"
): FundingOpportunity[] {
  const copy = [...rows];
  copy.sort((a, b) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "amount") return (b.amount_max ?? b.amount_min ?? 0) - (a.amount_max ?? a.amount_min ?? 0);
    if (sort === "opening") {
      return (a.opens_on || "9999").localeCompare(b.opens_on || "9999");
    }
    const aClose = a.closes_on || "9999-12-31";
    const bClose = b.closes_on || "9999-12-31";
    return aClose.localeCompare(bClose);
  });
  return copy;
}

export const FUNDING_CSV_HEADERS = [
  "slug",
  "title",
  "funder",
  "opportunity_type",
  "region",
  "career_stage",
  "amount_min",
  "amount_max",
  "amount_label",
  "opens_on",
  "closes_on",
  "description",
  "eligibility",
  "apply_url",
  "source_url",
  "logo_url",
  "archived",
] as const;

export function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function parseCsvRecords(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((value) => value.trim() !== "")) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((values) => {
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = (values[index] || "").trim();
    });
    return record;
  });
}

export const FUNDING_SELECT_WITHOUT_LOGO =
  "id, slug, title, funder, opportunity_type, region, career_stage, amount_min, amount_max, amount_label, opens_on, closes_on, description, eligibility, apply_url, source_url, archived";

export const FUNDING_SELECT = `${FUNDING_SELECT_WITHOUT_LOGO}, logo_url`;

function numOrNull(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function mapFundingRow(row: Record<string, unknown>): FundingOpportunity {
  return {
    id: String(row.id || ""),
    slug: String(row.slug || ""),
    title: String(row.title || ""),
    funder: String(row.funder || ""),
    opportunity_type: (row.opportunity_type as FundingOpportunity["opportunity_type"]) || "grant",
    region: (row.region as FundingOpportunity["region"]) || "national",
    career_stage: (row.career_stage as FundingOpportunity["career_stage"]) || "all",
    amount_min: numOrNull(row.amount_min),
    amount_max: numOrNull(row.amount_max),
    amount_label: String(row.amount_label || ""),
    opens_on: row.opens_on ? String(row.opens_on).slice(0, 10) : null,
    closes_on: row.closes_on ? String(row.closes_on).slice(0, 10) : null,
    description: String(row.description || ""),
    eligibility: String(row.eligibility || ""),
    apply_url: String(row.apply_url || ""),
    source_url: String(row.source_url || ""),
    logo_url: row.logo_url ? String(row.logo_url) : null,
    archived: Boolean(row.archived),
  };
}

export function emptyFundingDraft(): Omit<FundingOpportunity, "id"> {
  return {
    slug: "",
    title: "",
    funder: "",
    opportunity_type: "grant",
    region: "national",
    career_stage: "all",
    amount_min: null,
    amount_max: null,
    amount_label: "",
    opens_on: null,
    closes_on: null,
    description: "",
    eligibility: "",
    apply_url: "",
    source_url: "",
    logo_url: null,
    archived: false,
  };
}
