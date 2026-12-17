import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  displayWorkshopTitle,
  formatWorkshopDate,
  workshopById,
  WORKSHOP_CAPACITY,
  WORKSHOP_EVENTS,
} from "@/lib/workshop-events";
import {
  getAllSpotStats,
  PENDING_HOLD_MINUTES,
  type AdminWorkshopSignup,
  type WorkshopSpotStats,
} from "@/lib/workshop-signups";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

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

function holdStillCounts(createdAt: string): boolean {
  const created = Date.parse(createdAt);
  if (!Number.isFinite(created)) return false;
  return Date.now() - created < PENDING_HOLD_MINUTES * 60_000;
}

/**
 * Lists workshop Checkout signups for Admin.
 * Default: paid + pending (pending holds are what make public spots drop before webhook marks paid).
 */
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

  // Fetch broadly, then filter in app code (avoids .in() filter quirks; pending must always be visible).
  const { data, error } = await service
    .from("workshop_signups")
    .select(
      "id, workshop_event_id, email, status, created_at, paid_at, stripe_checkout_session_id"
    )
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

  const allRows = (data || []) as SignupRow[];
  const rows = includeExpired
    ? allRows
    : allRows.filter((row) => row.status === "paid" || row.status === "pending");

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
    const countsTowardCapacity =
      row.status === "paid" || (row.status === "pending" && holdStillCounts(row.created_at));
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
      countsTowardCapacity,
    };
  });

  const counts = {
    paid: signups.filter((row) => row.status === "paid").length,
    pending: signups.filter((row) => row.status === "pending").length,
    pendingHolding: signups.filter(
      (row) => row.status === "pending" && row.countsTowardCapacity
    ).length,
    expired: allRows.filter((row) => row.status === "expired").length,
  };

  let spots: Record<string, WorkshopSpotStats> = {};
  try {
    spots = await getAllSpotStats(service);
  } catch {
    spots = Object.fromEntries(
      WORKSHOP_EVENTS.map((event) => [
        event.id,
        {
          workshopEventId: event.id,
          capacity: WORKSHOP_CAPACITY,
          paid: 0,
          held: 0,
          remaining: WORKSHOP_CAPACITY,
          soldOut: false,
        } satisfies WorkshopSpotStats,
      ])
    );
  }

  const occupied = WORKSHOP_EVENTS.map((event) => {
    const stats = spots[event.id];
    const label = workshopLabel(event.id);
    return {
      workshopEventId: event.id,
      workshopTitle: label.title,
      paid: stats?.paid ?? 0,
      held: stats?.held ?? 0,
      remaining: stats?.remaining ?? WORKSHOP_CAPACITY,
      capacity: stats?.capacity ?? WORKSHOP_CAPACITY,
    };
  }).filter((row) => row.paid > 0 || row.held > 0);

  return NextResponse.json({
    success: true,
    signups,
    counts,
    occupied,
    pendingHoldMinutes: PENDING_HOLD_MINUTES,
  });
}
