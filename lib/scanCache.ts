// In-memory scan result cache with 24h TTL.
// Key: canonical form of (query + sorted engines).
// Falls back gracefully — a cache miss always runs the real scan.

import type { ScanResponse } from "@/app/api/scan/route";

const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

type CacheEntry = { response: ScanResponse; cachedAt: number };
const cache = new Map<string, CacheEntry>();

let lastPrune = Date.now();
function maybePrune() {
  const now = Date.now();
  if (now - lastPrune < 3_600_000) return; // prune at most once per hour
  lastPrune = now;
  for (const [key, entry] of cache) {
    if (now - entry.cachedAt > TTL_MS) cache.delete(key);
  }
}

export function cacheKey(query: string, engines: string[]): string {
  return `${query.trim().toLowerCase()}::${[...engines].sort().join(",")}`;
}

export function getCached(key: string): ScanResponse | null {
  maybePrune();
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.response;
}

export function setCached(key: string, response: ScanResponse): void {
  cache.set(key, { response, cachedAt: Date.now() });
}

export function invalidate(key: string): void {
  cache.delete(key);
}
