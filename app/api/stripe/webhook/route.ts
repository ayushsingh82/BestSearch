import { getStripe } from "@/lib/stripe";
import { getAdminClient } from "@/lib/supabase/admin";
import type Stripe from "stripe";

export const runtime = "nodejs";

type SubUpdate = {
  user_id: string;
  plan?: string;
  status: string;
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  current_period_end?: string | null;
  updated_at: string;
};

async function persist(update: SubUpdate) {
  const admin = getAdminClient();
  if (!admin) throw new Error("SUPABASE_SERVICE_ROLE_KEY not set");
  const { error } = await admin.from("subscriptions").upsert(update, { onConflict: "user_id" });
  if (error) throw new Error(`Saving subscription failed: ${error.message}`);
}

function planFromMeta(meta: Stripe.Metadata | null | undefined): string | undefined {
  const p = meta?.plan;
  if (p === "starter" || p === "pro" || p === "enterprise") return p;
  return undefined;
}

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return Response.json(
      { error: "Webhook not configured" },
      { status: 503 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid signature";
    return Response.json({ error: msg }, { status: 400 });
  }

  const now = new Date().toISOString();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId =
        (session.metadata?.user_id as string | undefined) ??
        (session.client_reference_id ?? undefined);
      if (!userId) break;
      await persist({
        user_id: userId,
        plan: planFromMeta(session.metadata) ?? "starter",
        status: "active",
        stripe_customer_id:
          typeof session.customer === "string" ? session.customer : null,
        stripe_subscription_id:
          typeof session.subscription === "string" ? session.subscription : null,
        updated_at: now,
      });
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.user_id as string | undefined;
      if (!userId) break;
      type SubWithPeriodEnd = Stripe.Subscription & { current_period_end?: number };
      const periodEnd = (sub as SubWithPeriodEnd).current_period_end;
      await persist({
        user_id: userId,
        plan: planFromMeta(sub.metadata),
        status: sub.status,
        stripe_customer_id:
          typeof sub.customer === "string" ? sub.customer : null,
        stripe_subscription_id: sub.id,
        current_period_end: periodEnd
          ? new Date(periodEnd * 1000).toISOString()
          : null,
        updated_at: now,
      });
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.user_id as string | undefined;
      if (!userId) break;
      await persist({
        user_id: userId,
        plan: "free",
        status: "canceled",
        stripe_subscription_id: sub.id,
        updated_at: now,
      });
      break;
    }
    default:
      break;
  }

  return Response.json({ received: true });
}
