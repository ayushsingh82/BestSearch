import { getAdminClient } from "@/lib/supabase/admin";
import { detectBot, detectDevice } from "@/lib/botDetection";

/**
 * POST /api/collect — public ingestion endpoint hit by public/track.js on every
 * pageview of a customer's site. Runs with the service-role client because the
 * caller is an anonymous visitor's browser, not an authenticated dashboard user.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: Request) {
  const admin = getAdminClient();
  if (!admin) {
    return Response.json({ error: "Analytics not configured" }, { status: 503, headers: CORS_HEADERS });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: CORS_HEADERS });
  }

  const websiteId = typeof body.website_id === "string" ? body.website_id : null;
  const sessionId = typeof body.session_id === "string" ? body.session_id : null;
  if (!websiteId || !sessionId) {
    return Response.json({ error: "website_id and session_id required" }, { status: 400, headers: CORS_HEADERS });
  }

  const { data: site } = await admin
    .from("sites")
    .select("id")
    .eq("website_id", websiteId)
    .maybeSingle();
  if (!site) {
    return Response.json({ error: "Unknown website_id" }, { status: 404, headers: CORS_HEADERS });
  }

  const userAgent = req.headers.get("user-agent");
  const bot = detectBot(userAgent);
  const country = req.headers.get("x-vercel-ip-country") ?? null;

  const path = typeof body.path === "string" ? body.path.slice(0, 512) : "/";
  const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 512) : null;
  const utm = (typeof body.utm === "object" && body.utm !== null ? body.utm : {}) as Record<string, unknown>;

  await admin.from("site_events").insert({
    site_id: site.id,
    session_id: sessionId,
    path,
    referrer,
    country,
    device: detectDevice(userAgent),
    is_bot: !!bot,
    bot_name: bot?.name ?? null,
    bot_category: bot?.category ?? null,
    utm_source: typeof utm.source === "string" ? utm.source.slice(0, 128) : null,
    utm_medium: typeof utm.medium === "string" ? utm.medium.slice(0, 128) : null,
    utm_campaign: typeof utm.campaign === "string" ? utm.campaign.slice(0, 128) : null,
    utm_content: typeof utm.content === "string" ? utm.content.slice(0, 128) : null,
    utm_term: typeof utm.term === "string" ? utm.term.slice(0, 128) : null,
  });

  return Response.json({ ok: true }, { headers: CORS_HEADERS });
}
