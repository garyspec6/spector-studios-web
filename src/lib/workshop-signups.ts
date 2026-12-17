import type { SupabaseClient } from "@supabase/supabase-js";
import { WORKSHOP_CAPACITY, WORKSHOP_EVENTS, workshopById } from "@/lib/workshop-events";

export const WORKSHOP_SIGNUP_KIND = "workshop_signup";

/** Pending checkout holds older than this no longer count toward capacity. */
export const PENDING_HOLD_MINUTES = 45;

export type WorkshopSpotStats = {
  workshopEventId: string;
  capacity: number;
  paid: number;
  held: number;
  remaining: number;
  soldOut: boolean;
};

/** Admin list row for paid / pending / expired Checkout signups. */
export type AdminWorkshopSignup = {
  id: string;
  workshopEventId: string;
  workshopTitle: string;
  workshopDate: string | null;
  workshopDateLabel: string | null;
  email: string | null;
  fullName: string | null;
  status: "pending" | "paid" | "expired" | string;
  createdAt: string;
  paidAt: string | null;
  stripeCheckoutSessionId: string;
  /** True when this row currently reduces public remaining spots (paid, or pending within hold window). */
  countsTowardCapacity?: boolean;
};

function holdCutoffIso(minutes = PENDING_HOLD_MINUTES): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

export function isKnownWorkshopEventId(id: string): boolean {
  return Boolean(workshopById(id));
}

export async function countPaidSignups(
  supabase: SupabaseClient,
  workshopEventId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("workshop_signups")
    .select("id", { count: "exact", head: true })
    .eq("workshop_event_id", workshopEventId)
    .eq("status", "paid");
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function countHeldSignups(
  supabase: SupabaseClient,
  workshopEventId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("workshop_signups")
    .select("id", { count: "exact", head: true })
    .eq("workshop_event_id", workshopEventId)
    .eq("status", "pending")
    .gte("created_at", holdCutoffIso());
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function getSpotStats(
  supabase: SupabaseClient,
  workshopEventId: string
): Promise<WorkshopSpotStats> {
  const [paid, held] = await Promise.all([
    countPaidSignups(supabase, workshopEventId),
    countHeldSignups(supabase, workshopEventId),
  ]);
  const taken = paid + held;
  const remaining = Math.max(0, WORKSHOP_CAPACITY - taken);
  return {
    workshopEventId,
    capacity: WORKSHOP_CAPACITY,
    paid,
    held,
    remaining,
    soldOut: remaining <= 0,
  };
}

export async function getAllSpotStats(
  supabase: SupabaseClient
): Promise<Record<string, WorkshopSpotStats>> {
  const ids = WORKSHOP_EVENTS.map((event) => event.id);
  const entries = await Promise.all(
    ids.map(async (id) => [id, await getSpotStats(supabase, id)] as const)
  );
  return Object.fromEntries(entries);
}

export async function insertPendingSignup(
  supabase: SupabaseClient,
  input: {
    workshopEventId: string;
    stripeCheckoutSessionId: string;
    email?: string | null;
  }
): Promise<void> {
  const { error } = await supabase.from("workshop_signups").insert({
    workshop_event_id: input.workshopEventId,
    stripe_checkout_session_id: input.stripeCheckoutSessionId,
    email: input.email?.trim().toLowerCase() || null,
    status: "pending",
  });
  if (error) throw new Error(error.message);
}

export async function markSignupPaid(
  supabase: SupabaseClient,
  input: {
    workshopEventId: string;
    stripeCheckoutSessionId: string;
    stripePaymentIntentId?: string | null;
    email?: string | null;
  }
): Promise<"recorded" | "duplicate" | "sold_out"> {
  const existing = await supabase
    .from("workshop_signups")
    .select("id, status")
    .eq("stripe_checkout_session_id", input.stripeCheckoutSessionId)
    .maybeSingle();

  if (existing.error) throw new Error(existing.error.message);

  if (existing.data?.status === "paid") {
    return "duplicate";
  }

  const paidFields = {
    status: "paid" as const,
    paid_at: new Date().toISOString(),
    email: input.email?.trim().toLowerCase() || null,
    stripe_payment_intent_id: input.stripePaymentIntentId || null,
    workshop_event_id: input.workshopEventId,
  };

  // Pending rows already held a spot; always convert them to paid.
  if (existing.data?.status === "pending") {
    const { error } = await supabase
      .from("workshop_signups")
      .update(paidFields)
      .eq("id", existing.data.id);
    if (error) throw new Error(error.message);
    return "recorded";
  }

  const paid = await countPaidSignups(supabase, input.workshopEventId);
  if (paid >= WORKSHOP_CAPACITY) {
    return "sold_out";
  }

  const { error } = await supabase.from("workshop_signups").insert({
    stripe_checkout_session_id: input.stripeCheckoutSessionId,
    ...paidFields,
  });
  if (error) {
    if (error.code === "23505") return "duplicate";
    throw new Error(error.message);
  }
  return "recorded";
}

export async function expirePendingSignup(
  supabase: SupabaseClient,
  stripeCheckoutSessionId: string
): Promise<void> {
  const { error } = await supabase
    .from("workshop_signups")
    .update({ status: "expired" })
    .eq("stripe_checkout_session_id", stripeCheckoutSessionId)
    .eq("status", "pending");
  if (error) throw new Error(error.message);
}
