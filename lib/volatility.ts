import type { SupabaseClient } from "@supabase/supabase-js";

export type VolatilityResult = {
  volatility_index: number;
  stability_label: "Stable" | "Moderate" | "High volatility";
};

/**
 * Fetch last 5 scans for same query (by same user or any), get top 3 per scan,
 * compute rank movement variance, return 0-100 index and label.
 */
export async function computeAndUpdateVolatility(
  supabase: SupabaseClient,
  currentScanId: string,
  query: string
): Promise<VolatilityResult | null> {
  const { data: scans } = await supabase
    .from("scans")
    .select("id, created_at")
    .eq("query", query)
    .order("created_at", { ascending: false })
    .limit(6);

  if (!scans || scans.length < 2) return null;

  const scanIds = scans.map((s) => s.id);
  const { data: results } = await supabase
    .from("scan_results")
    .select("scan_id, leaderboard")
    .in("scan_id", scanIds);

  if (!results || results.length === 0) return null;

  const byScan = new Map<string, { name: string }[]>();
  for (const row of results) {
    if (byScan.has(row.scan_id)) continue;
    const leaderboard = (row.leaderboard as { name: string; score: number }[]) ?? [];
    const top3 = leaderboard
      .slice(0, 3)
      .map((e) => ({ name: (e.name ?? "").trim() }))
      .filter((e) => e.name.length > 0);
    byScan.set(row.scan_id, top3);
  }

  const allNames = new Set<string>();
  byScan.forEach((top3) => top3.forEach((e) => allNames.add(e.name)));

  let totalVariance = 0;
  let count = 0;
  for (const name of allNames) {
    const ranks: number[] = [];
    for (const scanId of scanIds) {
      const top3 = byScan.get(scanId) ?? [];
      const idx = top3.findIndex((e) => e.name === name);
      if (idx >= 0) ranks.push(idx + 1);
    }
    if (ranks.length >= 2) {
      const mean = ranks.reduce((a, b) => a + b, 0) / ranks.length;
      const variance =
        ranks.reduce((acc, r) => acc + (r - mean) ** 2, 0) / ranks.length;
      totalVariance += variance;
      count++;
    }
  }

  const avgVariance = count > 0 ? totalVariance / count : 0;
  const volatility_index = Math.min(100, Math.round(avgVariance * 15));
  const stability_label: VolatilityResult["stability_label"] =
    volatility_index <= 33
      ? "Stable"
      : volatility_index <= 66
        ? "Moderate"
        : "High volatility";

  return { volatility_index, stability_label };
}
