import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createServiceClient } from "@/lib/supabase/admin";
import {
  applyMembershipUpdate,
  customerId,
  customerIdFromInvoice,
  invoiceWillRetry,
  membershipMetaFromInvoice,
  paidTierFromSession,
  subscriptionIdFromInvoice,
  tierFromSubscription,
  userIdFromSession,
  userIdFromSubscription,
} from "@/lib/stripe-membership";
import {
  WORKSHOP_SIGNUP_KIND,
  expirePendingSignup,
  markSignupPaid,
} from "@/lib/workshop-signups";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function paymentIntentId(session: Stripe.Checkout.Session): string | null {
  if (typeof session.payment_intent === "string") return session.payment_intent;
  return session.payment_intent?.id || null;
}

export async function POST(request: Request) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripeSecret || !webhookSecret) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const raw = await request.text();
  const stripe = new Stripe(stripeSecret);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (
          session.mode === "payment" &&
          session.metadata?.kind === WORKSHOP_SIGNUP_KIND &&
          session.metadata.workshop_event_id
        ) {
          const result = await markSignupPaid(supabase, {
            workshopEventId: session.metadata.workshop_event_id,
            stripeCheckoutSessionId: session.id,
            stripePaymentIntentId: paymentIntentId(session),
            email: session.customer_details?.email || session.customer_email,
          });
          if (result === "sold_out") {
            console.error(
              "[webhooks/stripe] workshop sold out after payment",
              session.id,
              session.metadata.workshop_event_id
            );
          }
          break;
        }
        if (session.mode !== "subscription") break;
        const tier = paidTierFromSession(session);
        const userId = userIdFromSession(session);
        if (!tier || !userId) break;
        const subId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id || null;
        await applyMembershipUpdate(supabase, {
          userId,
          customerId: customerId(session.customer),
          subscriptionId: subId,
          tier,
        });
        break;
      }
      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.metadata?.kind === WORKSHOP_SIGNUP_KIND) {
          await expirePendingSignup(supabase, session.id);
        }
        break;
      }
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        if (!sub.metadata?.membership_tier && !sub.metadata?.supabase_user_id) break;
        await applyMembershipUpdate(supabase, {
          userId: userIdFromSubscription(sub),
          customerId: customerId(sub.customer),
          subscriptionId: sub.id,
          tier: tierFromSubscription(sub),
          clearSubscription: tierFromSubscription(sub) === "free",
        });
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await applyMembershipUpdate(supabase, {
          userId: userIdFromSubscription(sub),
          customerId: customerId(sub.customer),
          subscriptionId: sub.id,
          tier: "free",
          clearSubscription: true,
        });
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoiceWillRetry(invoice)) break;
        const meta = membershipMetaFromInvoice(invoice);
        if (!meta.membership_tier && !meta.supabase_user_id) break;
        const subId = subscriptionIdFromInvoice(invoice);
        await applyMembershipUpdate(supabase, {
          userId: meta.supabase_user_id || null,
          customerId: customerIdFromInvoice(invoice),
          subscriptionId: subId,
          tier: "free",
          clearSubscription: true,
        });
        break;
      }
      default:
        break;
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Webhook handler failed.";
    console.error("[webhooks/stripe]", event.type, message);
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
