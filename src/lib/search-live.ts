import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { loadPublicProfiles } from "@/lib/public-profiles";
import { fetchFundingOpportunities } from "@/lib/funding-fetch";
import { formatRoleLabel } from "@/lib/member-roles";
import { isSetupGap } from "@/lib/supabase/missing";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";
import type { SearchDoc } from "@/lib/search";

function publicClient(): SupabaseClient | null {
  const url = supabaseUrl();
  const key = supabaseAnonKey();
  if (!url || !key) return null;
  return createClient(url, key);
}

function doc(
  id: string,
  href: string,
  title: string,
  category: SearchDoc["category"],
  body: string,
  kind: string
): SearchDoc {
  return { id, href, title, category, body, kind };
}

async function safeRows(
  query: PromiseLike<{ data: unknown; error: unknown }>
): Promise<Record<string, unknown>[]> {
  try {
    const { data, error } = await query;
    if (error) {
      if (isSetupGap(error)) return [];
      return [];
    }
    return Array.isArray(data) ? (data as Record<string, unknown>[]) : [];
  } catch {
    return [];
  }
}

function text(...parts: unknown[]): string {
  return parts
    .flat()
    .filter((part) => typeof part === "string" && part.trim())
    .join(" ");
}

export async function fetchLiveDocuments(): Promise<{ docs: SearchDoc[]; liveFunding: boolean }> {
  const supabase = publicClient();
  if (!supabase) return { docs: [], liveFunding: false };

  const [
    funding,
    profiles,
    jobs,
    equipment,
    vendors,
    companies,
    memberGear,
    memberVendors,
    modules,
    workshopRows,
  ] = await Promise.all([
    fetchFundingOpportunities(supabase, { archived: false, order: "closes_on" }),
    loadPublicProfiles(supabase),
    safeRows(
      supabase
        .from("job_posts")
        .select("id, title, company_name, description, city, status")
        .eq("status", "published")
    ),
    safeRows(
      supabase.from("equipment_rentals").select("id, name, category, city").eq("is_active", true)
    ),
    safeRows(
      supabase.from("vendor_listings").select("id, name, service_type, city").eq("is_active", true)
    ),
    safeRows(
      supabase
        .from("production_companies")
        .select("id, name, focus_area, city, is_hiring")
        .eq("is_active", true)
    ),
    safeRows(
      supabase
        .from("member_equipment_listings")
        .select("id, title, category, description, city, status")
        .eq("status", "approved")
    ),
    safeRows(
      supabase
        .from("member_vendor_listings")
        .select("id, kind, name, detail, city, is_hiring, status")
        .eq("status", "approved")
    ),
    safeRows(supabase.from("training_modules").select("id, name, description")),
    safeRows(supabase.from("workshop_events").select("id, title, date, location, href")),
  ]);

  const docs: SearchDoc[] = [];
  let liveFunding = false;

  if (!funding.setupRequired && !funding.error && funding.rows.length > 0) {
    liveFunding = true;
    for (const row of funding.rows) {
      if (row.archived) continue;
      docs.push(
        doc(
          `funding-${row.slug}`,
          `/funding/${row.slug}`,
          row.title,
          "Funding",
          text(row.funder, row.opportunity_type, row.region, row.career_stage, row.amount_label, row.description, row.eligibility),
          "funding"
        )
      );
    }
  }

  if (!profiles.error) {
    for (const profile of profiles.data) {
      const name = profile.full_name?.trim() || "Member";
      docs.push(
        doc(
          `directory-${profile.id}`,
          `/directory/${profile.id}`,
          name,
          "Directory",
          text(formatRoleLabel(profile.role), profile.show_bio !== false ? profile.bio : "", profile.show_location ? profile.location : ""),
          "directory"
        )
      );
    }
  }

  for (const row of jobs) {
    docs.push(
      doc(
        `job-${String(row.id)}`,
        "/jobs",
        String(row.title || "Job"),
        "Jobs",
        text(row.company_name, row.city, row.description),
        "job"
      )
    );
  }

  for (const row of equipment) {
    docs.push(
      doc(
        `rental-${String(row.id)}`,
        "/equipment-vendors",
        String(row.name || "Equipment rental"),
        "Equipment",
        text(row.category, row.city, "rental"),
        "equipment"
      )
    );
  }

  for (const row of vendors) {
    docs.push(
      doc(
        `vendor-${String(row.id)}`,
        "/equipment-vendors",
        String(row.name || "Vendor"),
        "Equipment",
        text(row.service_type, row.city, "vendor"),
        "equipment"
      )
    );
  }

  for (const row of companies) {
    docs.push(
      doc(
        `company-${String(row.id)}`,
        "/equipment-vendors",
        String(row.name || "Production company"),
        "Partners",
        text(row.focus_area, row.city, row.is_hiring ? "hiring" : ""),
        "company"
      )
    );
  }

  for (const row of memberGear) {
    docs.push(
      doc(
        `member-gear-${String(row.id)}`,
        "/equipment-vendors",
        String(row.title || "Member equipment"),
        "Equipment",
        text(row.category, row.city, row.description),
        "equipment"
      )
    );
  }

  for (const row of memberVendors) {
    docs.push(
      doc(
        `member-vendor-${String(row.id)}`,
        "/equipment-vendors",
        String(row.name || "Listing"),
        "Equipment",
        text(row.kind, row.city, row.detail, row.is_hiring ? "hiring" : ""),
        "equipment"
      )
    );
  }

  for (const row of modules) {
    docs.push(
      doc(
        `module-${String(row.id)}`,
        "/training",
        String(row.name || "Training module"),
        "Training",
        text(row.description),
        "training"
      )
    );
  }

  for (const row of workshopRows) {
    const href = typeof row.href === "string" && row.href.startsWith("/") ? row.href : "/workshops";
    docs.push(
      doc(
        `workshop-event-${String(row.id)}`,
        href,
        String(row.title || "Workshop"),
        "Workshops",
        text(row.date, row.location),
        "workshop"
      )
    );
  }

  return { docs, liveFunding };
}
