import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { originFrom } from "@/lib/stripe-membership";
import { isMissingColumn } from "@/lib/supabase/missing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Billing coming soon." }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to manage billing." }, { status: 401 });
  }

  const profileRes = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle();
  if (profileRes.error && isMissingColumn(profileRes.error)) {
    return NextResponse.json(
      { error: "Billing is setting up. Run stripe-membership-setup.sql, then subscribe." },
      { status: 503 }
    );
  }
  const customerId = (profileRes.data as { stripe_customer_id?: string | null } | null)?.stripe_customer_id;
  if (!customerId) {
    return NextResponse.json(
      { error: "No billing account yet. Subscribe first, then you can manage billing." },
      { status: 400 }
    );
  }

  const stripe = new Stripe(secret);
  const origin = originFrom(request);
  try {
    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/payment`,
    });
    if (!portal.url) {
      return NextResponse.json({ error: "Billing could not open. Try again." }, { status: 500 });
    }
    return NextResponse.json({ url: portal.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Billing could not open.";
    console.error("[membership/portal]", message);
    return NextResponse.json({ error: "Billing could not open. Try again." }, { status: 500 });
  }
}
