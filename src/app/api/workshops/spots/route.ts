import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { WORKSHOP_CAPACITY, WORKSHOP_EVENTS } from "@/lib/workshop-events";
import { getAllSpotStats } from "@/lib/workshop-signups";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function emptyStats() {
  return Object.fromEntries(
    WORKSHOP_EVENTS.map((event) => [
      event.id,
      {
        workshopEventId: event.id,
        capacity: WORKSHOP_CAPACITY,
        paid: 0,
        held: 0,
        remaining: WORKSHOP_CAPACITY,
        soldOut: false,
      },
    ])
  );
}

export async function GET() {
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ spots: emptyStats(), source: "defaults" });
  }

  try {
    const spots = await getAllSpotStats(supabase);
    return NextResponse.json({ spots, source: "database" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Could not load spots.";
    console.error("[workshops/spots]", message);
    return NextResponse.json({ spots: emptyStats(), source: "defaults" });
  }
}
