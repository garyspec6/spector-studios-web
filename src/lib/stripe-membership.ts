import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import type { MembershipTier } from "@/lib/membership";
import { paidTierFromUnknown, type PaidMembershipTier } from "@/lib/membership-plans";
import { isMissingColumn } from "@/lib/supabase/missing";

export function originFrom(request: Request): string {
  const header = request.headers.get("origin");
  if (header) return header.replace(/\/$/, "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  if (host) return `${proto}://${host}`;
  return "https://spector-studios-web.vercel.app";
}

export async function applyMembershipUpdate(
  supabase: SupabaseClient,
  input: {
    userId?: string | null;
    customerId?: string | null;
    subscriptionId?: string | null;
    tier: MembershipTier;
    clearSubscription?: boolean;
  }
): Promise<void> {
  const updated_at = new Date().toISOString();
  const full: Record<string, unknown> = {
    membership_tier: input.tier,
    updated_at,
  };
  if (input.customerId) full.stripe_customer_id = input.customerId;
  if (input.clearSubscription) full.stripe_subscription_id = null;
  else if (input.subscriptionId) full.stripe_subscription_id = input.subscriptionId;

  const slim = { membership_tier: input.tier, updated_at };

  const attempts: { column: string; value: string }[] = [];
  if (input.userId) attempts.push({ column: "id", value: input.userId });
  if (input.customerId) attempts.push({ column: "stripe_customer_id", value: input.customerId });
  if (input.subscriptionId) attempts.push({ column: "stripe_subscription_id", value: input.subscriptionId });
  if (attempts.length === 0) return;

  for (const attempt of attempts) {
    const first = await supabase.from("profiles").update(full).eq(attempt.column, attempt.value);
    if (!first.error) return;
    if (isMissingColumn(first.error) && attempt.column === "id") {
      const retry = await supabase.from("profiles").update(slim).eq("id", attempt.value);
      if (!retry.error) return;
    }
  }
}

export function tierFromSubscription(sub: Stripe.Subscription): MembershipTier {
  const status = sub.status;
  if (
    status === "canceled" ||
    status === "unpaid" ||
    status === "incomplete_expired" ||
    status === "paused" ||
    status === "incomplete"
  ) {
    return "free";
  }
  return paidTierFromUnknown(sub.metadata?.membership_tier) || "free";
}

export function userIdFromSubscription(sub: Stripe.Subscription): string | null {
  return sub.metadata?.supabase_user_id || null;
}

export function userIdFromSession(session: Stripe.Checkout.Session): string | null {
  return session.metadata?.supabase_user_id || session.client_reference_id || null;
}

export function paidTierFromSession(session: Stripe.Checkout.Session): PaidMembershipTier | null {
  return paidTierFromUnknown(session.metadata?.membership_tier);
}

export function customerId(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value !== "object") return null;
  const rec = value as { id?: unknown; deleted?: unknown };
  if (rec.deleted === true) return null;
  return typeof rec.id === "string" ? rec.id : null;
}

type InvoiceLike = {
  next_payment_attempt?: number | null;
  customer?: string | Stripe.Customer | Stripe.DeletedCustomer | null;
  subscription?: string | { id: string } | null;
  subscription_details?: { metadata?: Record<string, string> } | null;
  parent?: {
    subscription_details?: {
      metadata?: Record<string, string>;
      subscription?: string | { id: string } | null;
    } | null;
  } | null;
};

export function invoiceWillRetry(invoice: Stripe.Invoice): boolean {
  const next = (invoice as InvoiceLike).next_payment_attempt;
  return typeof next === "number" && next > 0;
}

export function membershipMetaFromInvoice(invoice: Stripe.Invoice): Record<string, string> {
  const raw = invoice as InvoiceLike;
  return raw.subscription_details?.metadata || raw.parent?.subscription_details?.metadata || {};
}

export function customerIdFromInvoice(invoice: Stripe.Invoice): string | null {
  return customerId((invoice as InvoiceLike).customer);
}

export function subscriptionIdFromInvoice(invoice: Stripe.Invoice): string | null {
  const raw = invoice as InvoiceLike;
  const sub = raw.subscription || raw.parent?.subscription_details?.subscription;
  if (!sub) return null;
  if (typeof sub === "string") return sub;
  return sub.id;
}
