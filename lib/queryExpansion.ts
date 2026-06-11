/**
 * Generate intelligent query variations across intent types.
 * When `location` is provided, injects geo-specific variations first (up to 6)
 * before the standard intent variations.
 * Returns up to 15 unique queries (duplicates removed).
 */
export function generateQueryVariations(baseQuery: string, location?: string): string[] {
  const q = baseQuery.trim();
  if (!q) return [];

  const variations: string[] = [];
  const loc = location?.trim();

  // 0. Location-specific variations (highest priority — run first when location set)
  if (loc) {
    variations.push(
      `best ${q} in ${loc}`,
      `top ${q} in ${loc}`,
      `${q} in ${loc}`,
      `recommended ${q} in ${loc}`,
      `best ${q} near ${loc}`,
      `${q} ${loc}`
    );
  }

  // 1. Commercial intent
  variations.push(
    `best ${q}`,
    `top ${q}`,
    `top 10 ${q}`,
    `famous ${q}`,
    `leading ${q}`
  );

  // 2. Comparison intent
  variations.push(
    `which is better ${q}`,
    `best vs alternatives ${q}`,
    `top rated ${q}`
  );

  // 3. Local intent (generic, shown even without explicit location)
  if (!loc) {
    variations.push(
      `${q} near me`,
      `${q} nearby`,
      `where to find ${q}`
    );
  }

  // 4. Review intent
  variations.push(
    `${q} reviews`,
    `honest review ${q}`,
    `${q} review 2026`
  );

  // 5. List intent
  variations.push(
    `trending ${q}`,
    `most recommended ${q}`,
    `list of ${q}`,
    `affordable ${q}`,
    `premium ${q}`,
    `best ${q} 2026`
  );

  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of variations) {
    const n = v.trim();
    if (n && !seen.has(n.toLowerCase())) {
      seen.add(n.toLowerCase());
      out.push(n);
    }
    if (out.length >= 15) break;
  }
  return out.slice(0, 15);
}
