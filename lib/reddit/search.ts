import { redditGet } from "./client";

export type RedditThread = {
  id: string;
  title: string;
  subreddit: string;
  permalink: string;
  author: string;
  score: number;
  num_comments: number;
  created_utc: number;
  excerpt: string;
};

type RedditListing = {
  data?: {
    children?: {
      data?: {
        id?: string;
        title?: string;
        subreddit?: string;
        permalink?: string;
        author?: string;
        score?: number;
        num_comments?: number;
        created_utc?: number;
        selftext?: string;
      };
    }[];
  };
};

export type RedditSort = "relevance" | "new" | "top" | "comments";
export type RedditTimeframe = "hour" | "day" | "week" | "month" | "year" | "all";

/**
 * Search Reddit for threads matching a query (brand name, product, category).
 * Read-only — used to surface conversations worth monitoring or replying to,
 * never to post anything.
 */
export async function searchReddit(
  query: string,
  opts: { limit?: number; sort?: RedditSort; timeframe?: RedditTimeframe } = {}
): Promise<RedditThread[]> {
  const { limit = 25, sort = "new", timeframe = "month" } = opts;

  const json = (await redditGet("/search", {
    q: query,
    sort,
    t: timeframe,
    limit,
    type: "link",
  })) as RedditListing | null;

  const children = json?.data?.children ?? [];

  return children
    .map((c) => c.data)
    .filter((d): d is NonNullable<typeof d> => !!d?.id && !!d.title)
    .map((d) => ({
      id: d.id!,
      title: d.title!,
      subreddit: d.subreddit ?? "unknown",
      permalink: d.permalink ? `https://www.reddit.com${d.permalink}` : "",
      author: d.author ?? "unknown",
      score: d.score ?? 0,
      num_comments: d.num_comments ?? 0,
      created_utc: d.created_utc ?? 0,
      excerpt: (d.selftext ?? "").slice(0, 400),
    }));
}
