import type { RedditThread } from "./search";

export type SubredditFit = {
  subreddit: string;
  mention_count: number;
  avg_score: number;
  avg_comments: number;
  fit_score: number; // 0-100, directional signal — not a scientific metric
};

/**
 * Groups threads by subreddit and scores how worth engaging with each
 * community is: engagement depth (upvotes + comments) plus how often your
 * search terms come up there at all.
 */
export function computeCommunityFit(threads: RedditThread[]): SubredditFit[] {
  const bySubreddit = new Map<string, RedditThread[]>();
  for (const t of threads) {
    const list = bySubreddit.get(t.subreddit) ?? [];
    list.push(t);
    bySubreddit.set(t.subreddit, list);
  }

  const rows: SubredditFit[] = Array.from(bySubreddit.entries()).map(([subreddit, list]) => {
    const avg_score = list.reduce((a, t) => a + t.score, 0) / list.length;
    const avg_comments = list.reduce((a, t) => a + t.num_comments, 0) / list.length;
    const engagement = avg_score + avg_comments * 2; // comments weigh heavier — real discussion, not just upvotes
    const volumeFactor = Math.min(list.length / 5, 1); // caps out once you've got 5+ mentions

    const fit_score = Math.round(Math.min(100, (engagement / 50) * 70 + volumeFactor * 30));

    return { subreddit, mention_count: list.length, avg_score: Math.round(avg_score), avg_comments: Math.round(avg_comments), fit_score };
  });

  return rows.sort((a, b) => b.fit_score - a.fit_score);
}
