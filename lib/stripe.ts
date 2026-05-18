import Stripe from "stripe";

let cached: Stripe | null | undefined;

/**
 * Returns a configured Stripe client, or null if STRIPE_SECRET_KEY is not set.
 * Lets routes degrade gracefully in environments without billing configured.
 */
export function getStripe(): Stripe | null {
  if (cached !== undefined) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    cached = null;
    return cached;
  }
  cached = new Stripe(key);
  return cached;
}

export const PLAN_PRICE_ENV: Record<"starter" | "pro", string> = {
  starter: "STRIPE_PRICE_STARTER",
  pro: "STRIPE_PRICE_PRO",
};

export type PlanId = keyof typeof PLAN_PRICE_ENV;

export const FREE_SCAN_LIMIT = 3;
