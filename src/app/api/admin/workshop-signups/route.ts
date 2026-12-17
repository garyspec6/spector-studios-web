import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  displayWorkshopTitle,
  formatWorkshopDate,
  workshopById,
} from "@/lib/workshop-events";
import type { AdminWorkshopSignup } from "@/lib/workshop-signups";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SignupRow = {
  id: string;
  workshop_event_id: string;
  email: string | null;
  status: string;
  created_at: string;
  paid_at: string | null;
  stripe_checkout_session_id: string;
};

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: NextResponse.json({ success: false, error: "Not signed in" }, { status: 401 }) };
  }
  const { data: me } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!me?.is_admin) {
    return { error: NextResponse.json({ success: false, error: "Admin only" }, { status: 403 }) };
  }
  return { supabase };
}

function workshopLabel(eventId: string): {
  title: string;
  date: string | null;
  dateLabel: string | null;
} {
  const event = workshopById(eventId);
  if (!event) {
    return { title: eventId, date: null, dateLabel: null };
  }
  return {
    title: event.week
      ? `Week ${event.week}: ${displayWorkshopTitle(event.title)}`
      : displayWorkshopTitle(event.title),
    date: event.date,
    dateLabel: formatWorkshopDate(event.date),
  };
}

/** Lists paid and pending workshop Checkout signups for Admin. */
export async function GET(request: Request) {
  const gate = await requireAdmin();
  if ("error" in gate && gate.error) return gate.error;

  const service = createServiceClient();
  if (!service) {
    return NextResponse.json(
      {
        success: false,
        error:
          "SUPABASE_SERVICE_ROLE_KEY is not set. Add it on Vercel, then redeploy. Signup rows are service-role only.",
      },
      { status: 503 }
    );
  }

  const url = new URL(request.url);
  const includeExpired = url.searchParams.get("includeExpired") === "1";
  const statuses = includeExpired ? ["paid", "pending", "expired"] : ["paid", "pending"];

  const { data, error } = await service
    .from("workshop_signups")
    .select(
      "id, workshop_event_id, email, status, created_at, paid_at, stripe_checkout_session_id"
    )
    .in("status", statuses)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    if (isSetupGap(error)) {
      return NextResponse.json(
        {
          success: false,
          setupRequired: true,
          error:
            "Workshop signups are not set up yet. Run docs/workshop-signups-setup.sql in the Supabase SQL Editor, then refresh.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }

  const rows = (data || []) as SignupRow[];
  const emails = [
    ...new Set(
      rows
        .map((row) => (row.email || "").trim().toLowerCase())
        .filter((email) => email.includes("@"))
    ),
  ];

  const nameByEmail = new Map<string, string>();
  if (emails.length > 0) {
    const { data: profiles } = await service
      .from("profiles")
      .select("email, full_name")
      .in("email", emails);
    for (const profile of (profiles || []) as { email?: string | null; full_name?: string | null }[]) {
      const email = (profile.email || "").trim().toLowerCase();
      const name = (profile.full_name || "").trim();
      if (email && name) nameByEmail.set(email, name);
    }
  }

  const signups: AdminWorkshopSignup[] = rows.map((row) => {
    const email = row.email?.trim().toLowerCase() || null;
    const label = workshopLabel(row.workshop_event_id);
    return {
      id: row.id,
      workshopEventId: row.workshop_event_id,
      workshopTitle: label.title,
      workshopDate: label.date,
      workshopDateLabel: label.dateLabel,
      email,
      fullName: email ? nameByEmail.get(email) || null : null,
      status: row.status,
      createdAt: row.created_at,
      paidAt: row.paid_at,
      stripeCheckoutSessionId: row.stripe_checkout_session_id,
    };
  });

  const counts = {
    paid: signups.filter((row) => row.status === "paid").length,
    pending: signups.filter((row) => row.status === "pending").length,
    expired: signups.filter((row) => row.status === "expired").length,
  };

  return NextResponse.json({ success: true, signups, counts });
}
