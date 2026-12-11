export type SlackAlertPayload = {
  query: string;
  target_brand: string;
  rank_before: number | null;
  rank_after: number | null;
  engines_gained: string[];
  engines_lost: string[];
};

export async function sendSlackAlert(webhookUrl: string, payload: SlackAlertPayload): Promise<void> {
  const { query, target_brand, rank_before, rank_after, engines_gained, engines_lost } = payload;

  // The URL is typed by the user: only ever post to Slack itself
  if (!webhookUrl.startsWith("https://hooks.slack.com/")) return;

  const lines: string[] = [`*BestSearch rank change: ${target_brand}*`, `Query: \`${query}\``];

  if (rank_before != null && rank_after != null) {
    const arrow = rank_after < rank_before ? "↑" : rank_after > rank_before ? "↓" : "→";
    lines.push(`Global rank: #${rank_before} ${arrow} #${rank_after}`);
  }
  if (engines_gained.length) lines.push(`Gained: ${engines_gained.join(", ")}`);
  if (engines_lost.length) lines.push(`Lost: ${engines_lost.join(", ")}`);

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: lines.join("\n") }),
  });
}
