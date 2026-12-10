import { NextResponse } from "next/server";
import Stripe from "stripe";
import { DONATE_MAX_CAD, DONATE_MIN_CAD } from "@/lib/donate-amounts";

export const runtime = "nodejs";

function originFrom(request: Request): string {
  const header = request.headers.get("origin");
  if (header) return header.replace(/\/$/, "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  if (host) return `${proto}://${host}`;
  return "https://spector-studios-web.vercel.app";
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Donations coming soon." }, { status: 503 });
  }

  let body: { amount?: unknown; frequency?: unknown };
  try {
    body = (await request.json()) as { amount?: unknown; frequency?: unknown };
  } catch {
    return NextResponse.json({ error: "Choose an amount to continue." }, { status: 400 });
  }

  const amount = typeof body.amount === "number" ? body.amount : Number(body.amount);
  if (!Number.isFinite(amount) || amount < DONATE_MIN_CAD || amount > DONATE_MAX_CAD) {
    return NextResponse.json(
      { error: `Enter an amount from $${DONATE_MIN_CAD} to $${DONATE_MAX_CAD} CAD.` },
      { status: 400 }
    );
  }

  const cents = Math.round(amount * 100);
  const monthly = body.frequency === "monthly";
  const origin = originFrom(request);

  const stripe = new Stripe(secret);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: monthly ? "subscription" : "payment",
      submit_type: monthly ? undefined : "donate",
      success_url: `${origin}/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/donate`,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "cad",
            unit_amount: cents,
            product_data: {
              name: monthly ? "Monthly donation to Spector Studios" : "Donation to Spector Studios",
            },
            recurring: monthly ? { interval: "month" } : undefined,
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
    console.error("[donate/checkout]", message);
    return NextResponse.json({ error: "Checkout could not start. Try again." }, { status: 500 });
  }
}
