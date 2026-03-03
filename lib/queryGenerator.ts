/**
 * Generate query variations for ranking coverage.
 */
export function generateSearchQueries(baseQuery: string): string[] {
  const q = baseQuery.trim();
  if (!q) return [];
  return [
    q,
    `${q} 2026`,
    `top 10 ${q}`,
    `most recommended ${q}`,
    `${q} near me`,
    `affordable ${q}`,
    `premium ${q}`,
    `hidden gems ${q}`,
    `highest rated ${q}`,
    `trending ${q}`,
  ];
}
