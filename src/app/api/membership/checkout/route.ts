import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { isPaidMembershipTier, planByTier } from "@/lib/membership-plans";
import { originFrom } from "@/lib/stripe-membership";
import { isMissingColumn } from "@/lib/supabase/missing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Membership checkout coming soon." }, { status: 503 });
  }

  let body: { tier?: unknown };
  try {
    body = (await request.json()) as { tier?: unknown };
  } catch {
    return NextResponse.json({ error: "Choose a membership plan." }, { status: 400 });
  }

  if (!isPaidMembershipTier(body.tier)) {
    return NextResponse.json({ error: "Choose Creator Membership or Industry / Company." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to subscribe." }, { status: 401 });
  }

  const plan = planByTier(body.tier);
  const cents = Math.round(plan.monthlyCad * 100);
  if (!Number.isFinite(cents) || cents < 100) {
    return NextResponse.json({ error: "This plan is not ready for checkout." }, { status: 400 });
  }

  let customerId: string | undefined;
  const profileRes = await supabase
    .from("profiles")
    .select("stripe_customer_id, email")
    .eq("id", user.id)
    .maybeSingle();
  if (!profileRes.error) {
    const existing = (profileRes.data as { stripe_customer_id?: string | null } | null)?.stripe_customer_id;
    if (existing) customerId = existing;
  } else if (!isMissingColumn(profileRes.error)) {
    console.error("[membership/checkout]", profileRes.error.message);
  }

  const origin = originFrom(request);
  const stripe = new Stripe(secret);
  const metadata = {
    supabase_user_id: user.id,
    membership_tier: body.tier,
  };

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment`,
      client_reference_id: user.id,
      customer: customerId,
      customer_email: customerId ? undefined : user.email || undefined,
      metadata,
      subscription_data: { metadata },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "cad",
            unit_amount: cents,
            recurring: { interval: "month" },
            product_data: { name: plan.name },
          },
        },
      ],
    });
    if (!session.url) {
      return NextResponse.json({ error: "Checkout could not start. Try again." }, { status: 500 });
    }
    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Checkout could not start.";
    console.error("[membership/checkout]", message);
    return NextResponse.json({ error: "Checkout could not start. Try again." }, { status: 500 });
  }
}
