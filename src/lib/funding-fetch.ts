import { isMissingColumn, isSetupGap } from "@/lib/supabase/missing";
import {
  FUNDING_SELECT,
  FUNDING_SELECT_WITHOUT_LOGO,
  mapFundingRow,
  type FundingOpportunity,
} from "@/lib/funding";

export async function fetchFundingOpportunities(
  supabase: { from: (relation: string) => unknown },
  options: {
    archived?: boolean;
    slug?: string;
    ids?: string[];
    order?: "closes_on" | "updated_at";
  } = {}
): Promise<{ rows: FundingOpportunity[]; setupRequired: boolean; error: string | null }> {
  function build(columns: string) {
    const table = supabase.from("funding_opportunities") as {
      select: (columns: string) => Record<string, (...args: never[]) => unknown>;
    };
    let query: unknown = table.select(columns);
    const chain = () =>
      query as {
        eq: (column: string, value: unknown) => unknown;
        in: (column: string, values: string[]) => unknown;
        order: (column: string, opts: { ascending: boolean; nullsFirst?: boolean }) => unknown;
      };
    if (options.archived === false) query = chain().eq("archived", false);
    if (options.slug) query = chain().eq("slug", options.slug);
    if (options.ids && options.ids.length > 0) query = chain().in("id", options.ids);
    if (options.order === "closes_on") {
      query = chain().order("closes_on", { ascending: true, nullsFirst: false });
    }
    if (options.order === "updated_at") {
      query = chain().order("updated_at", { ascending: false });
    }
    return query as Promise<{ data: Record<string, unknown>[] | null; error: { message: string } | null }>;
  }

  let res = await build(FUNDING_SELECT);
  if (res.error && isMissingColumn(res.error)) {
    res = await build(FUNDING_SELECT_WITHOUT_LOGO);
  }
  if (res.error) {
    if (isSetupGap(res.error)) return { rows: [], setupRequired: true, error: null };
    return { rows: [], setupRequired: false, error: res.error.message };
  }
  return { rows: (res.data || []).map(mapFundingRow), setupRequired: false, error: null };
}
