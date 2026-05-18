import { getStripe, PLAN_PRICE_ENV, type PlanId } from "@/lib/stripe";

/**
 * POST /api/stripe/checkout
 * Body: { plan: "starter" | "pro" }
 * Returns: { url } — Stripe Checkout Session URL.
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return Response.json(
      { error: "Billing not configured. Set STRIPE_SECRET_KEY." },
      { status: 503 }
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return Response.json(
      { error: "Auth not configured." },
      { status: 503 }
    );
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: { plan?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const plan = body.plan as PlanId;
  if (plan !== "starter" && plan !== "pro") {
    return Response.json(
      { error: "Invalid plan. Use 'starter' or 'pro'." },
      { status: 400 }
    );
  }

  const priceId = process.env[PLAN_PRICE_ENV[plan]];
  if (!priceId) {
    return Response.json(
      { error: `Missing price env var: ${PLAN_PRICE_ENV[plan]}` },
      { status: 503 }
    );
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin;

  const { data: existing } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    customer: existing?.stripe_customer_id ?? undefined,
    customer_email: existing?.stripe_customer_id ? undefined : user.email,
    client_reference_id: user.id,
    metadata: { user_id: user.id, plan },
    subscription_data: { metadata: { user_id: user.id, plan } },
    success_url: `${appUrl}/dashboard?billing=success`,
    cancel_url: `${appUrl}/dashboard?billing=cancelled`,
  });

  if (!session.url) {
    return Response.json({ error: "Stripe did not return a URL" }, { status: 500 });
  }

  return Response.json({ url: session.url });
}
