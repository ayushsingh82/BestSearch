import { requireUser } from "@/lib/auth";
import { consumeUsage } from "@/lib/usage";
import { scorePageAeo } from "@/lib/aeo/contentScorer";

export async function POST(req: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  try {
    const body = await req.json();
    const { url } = body as { url?: string };

    if (!url?.trim()) {
      return Response.json({ error: "url is required" }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(url.trim());
    } catch {
      return Response.json({ error: "Invalid URL" }, { status: 400 });
    }

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return Response.json({ error: "URL must be http or https" }, { status: 400 });
    }

    const usage = await consumeUsage(auth.supabase, "tool");
    if (usage instanceof Response) return usage;

    const score = await scorePageAeo(parsed.toString());
    return Response.json(score);
  } catch (err) {
    console.error("[AEO score]", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
