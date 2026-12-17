import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createServiceClient } from "@/lib/supabase/admin";
import { originFrom } from "@/lib/stripe-membership";
import {
  WORKSHOP_CAPACITY,
  WORKSHOP_PRICE_CAD,
  displayWorkshopTitle,
  workshopById,
} from "@/lib/workshop-events";
import {
  WORKSHOP_SIGNUP_KIND,
  getSpotStats,
  insertPendingSignup,
  isKnownWorkshopEventId,
} from "@/lib/workshop-signups";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Workshop checkout is not connected yet." }, { status: 503 });
  }

  let body: { workshopEventId?: unknown; email?: unknown };
  try {
    body = (await request.json()) as { workshopEventId?: unknown; email?: unknown };
  } catch {
    return NextResponse.json({ error: "Choose a workshop to continue." }, { status: 400 });
  }

  const workshopEventId =
    typeof body.workshopEventId === "string" ? body.workshopEventId.trim() : "";
  if (!workshopEventId || !isKnownWorkshopEventId(workshopEventId)) {
    return NextResponse.json({ error: "That workshop is not open for signup." }, { status: 400 });
  }

  const event = workshopById(workshopEventId)!;
  const email =
    typeof body.email === "string" && body.email.includes("@")
      ? body.email.trim().toLowerCase()
      : undefined;

  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Signup is not ready yet. Run workshop-signups-setup.sql, then try again." },
      { status: 503 }
    );
  }

  try {
    const spots = await getSpotStats(supabase, workshopEventId);
    if (spots.soldOut) {
      return NextResponse.json(
        { error: "This workshop is sold out.", spots },
        { status: 409 }
      );
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Could not check capacity.";
    console.error("[workshops/checkout] spots", message);
    return NextResponse.json(
      {
        error:
          "Signup is not ready yet. Run workshop-signups-setup.sql in Supabase, then try again.",
      },
      { status: 503 }
    );
  }

  const cents = Math.round(WORKSHOP_PRICE_CAD * 100);
  const origin = originFrom(request);
  const stripe = new Stripe(secret);
  const title = displayWorkshopTitle(event.title);
  const productName = event.week ? `Week ${event.week}: ${title}` : title;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${origin}/workshops/signup/thank-you?session_id={CHECKOUT_SESSION_ID}&workshop=${encodeURIComponent(workshopEventId)}`,
      cancel_url: `${origin}/workshops#workshop-${workshopEventId}`,
      customer_email: email,
      metadata: {
        kind: WORKSHOP_SIGNUP_KIND,
        workshop_event_id: workshopEventId,
      },
      payment_intent_data: {
        metadata: {
          kind: WORKSHOP_SIGNUP_KIND,
          workshop_event_id: workshopEventId,
        },
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "cad",
            unit_amount: cents,
            product_data: {
              name: productName,
              description: `Spector Studios workshop · ${event.date} · 1:00–2:00 PM local (weekend) · 1 of ${WORKSHOP_CAPACITY} spots`,
            },
          },
        },
      ],
    });

    if (!session.url || !session.id) {
      return NextResponse.json({ error: "Checkout could not start. Try again." }, { status: 500 });
    }

    try {
      await insertPendingSignup(supabase, {
        workshopEventId,
        stripeCheckoutSessionId: session.id,
        email,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not hold spot.";
      console.error("[workshops/checkout] pending", message);
      // Session still works; webhook can insert paid without a pending row.
    }

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Checkout could not start.";
    console.error("[workshops/checkout]", message);
    return NextResponse.json({ error: "Checkout could not start. Try again." }, { status: 500 });
  }
}
