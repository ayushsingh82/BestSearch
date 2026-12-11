import { requireUser } from "@/lib/auth";
import { consumeUsage } from "@/lib/usage";
import { searchReddit, type RedditSort, type RedditTimeframe } from "@/lib/reddit/search";
import { computeCommunityFit } from "@/lib/reddit/fitScore";

/**
 * GET /api/reddit/search?q=<brand or keyword>&sort=&timeframe=&limit=
 * Read-only Reddit search — surfaces threads worth monitoring/replying to,
 * plus a per-subreddit community fit score. Never posts anything.
 */
export async function GET(req: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim();
  if (!q) return Response.json({ error: "q is required" }, { status: 400 });

  const sort = (url.searchParams.get("sort") as RedditSort) || "new";
  const timeframe = (url.searchParams.get("timeframe") as RedditTimeframe) || "month";
  const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit") ?? "25", 10) || 25));

  const usage = await consumeUsage(auth.supabase, "tool");
  if (usage instanceof Response) return usage;

  try {
    const threads = await searchReddit(q, { sort, timeframe, limit });
    const communityFit = computeCommunityFit(threads);
    return Response.json({ threads, communityFit });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Reddit search failed" },
      { status: 502 }
    );
  }
}
