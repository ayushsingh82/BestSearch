/**
 * Generate intelligent query variations across intent types.
 * Returns up to 15 unique queries (duplicates removed).
 */
export function generateQueryVariations(baseQuery: string): string[] {
  const q = baseQuery.trim();
  if (!q) return [];

  const variations: string[] = [];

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

  // 3. Local intent
  variations.push(
    `${q} near me`,
    `${q} nearby`,
    `where to find ${q}`
  );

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
