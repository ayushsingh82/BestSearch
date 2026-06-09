// In-memory sliding-window rate limiter.
// Limits per IP (unauthenticated) or per user_id (authenticated).
// Note: per-instance — resets on cold start. Sufficient to stop accidental bursts;
// add Redis for cross-instance enforcement.

const WINDOW_MS = 60_000;      // 1 minute window
const MAX_PER_WINDOW = 5;      // max scans per window per identifier

type Entry = { count: number; windowStart: number };
const store = new Map<string, Entry>();

// Prune stale entries every 10 minutes to prevent unbounded growth
let lastPrune = Date.now();
function maybePrune() {
  const now = Date.now();
  if (now - lastPrune < 600_000) return;
  lastPrune = now;
  for (const [key, entry] of store) {
    if (now - entry.windowStart > WINDOW_MS) store.delete(key);
  }
}

export type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterMs: number };

export function checkRateLimit(identifier: string): RateLimitResult {
  maybePrune();
  const now = Date.now();
  const entry = store.get(identifier);

  if (!entry || now - entry.windowStart > WINDOW_MS) {
    store.set(identifier, { count: 1, windowStart: now });
    return { allowed: true, remaining: MAX_PER_WINDOW - 1 };
  }

  if (entry.count >= MAX_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterMs: WINDOW_MS - (now - entry.windowStart),
    };
  }

  entry.count++;
  return { allowed: true, remaining: MAX_PER_WINDOW - entry.count };
}
