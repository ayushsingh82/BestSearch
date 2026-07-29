import { suggestReply } from "@/lib/reddit/replySuggestion";

/**
 * POST /api/reddit/reply — draft a suggested reply for a human to review.
 * This endpoint only generates text; it never posts to Reddit.
 * Body: { title, excerpt, subreddit, target_brand }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.title || !body?.target_brand) {
    return Response.json({ error: "title and target_brand are required" }, { status: 400 });
  }

  try {
    const result = await suggestReply({
      title: String(body.title),
      excerpt: typeof body.excerpt === "string" ? body.excerpt : "",
      subreddit: typeof body.subreddit === "string" ? body.subreddit : "unknown",
      targetBrand: String(body.target_brand),
    });
    return Response.json(result);
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Reply generation failed" },
      { status: 502 }
    );
  }
}
