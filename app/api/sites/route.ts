import { createClient } from "@/lib/supabase/server";
import { randomUUID } from "crypto";

/**
 * GET /api/sites — return the current user's site, creating one on first call.
 * One site per user (see unique index sites_user_idx). The site's website_id
 * is the public token embedded in the public/track.js snippet.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { data: existing } = await supabase
    .from("sites")
    .select("id, name, website_id, domain, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) return Response.json({ site: existing });

  const { data: created, error } = await supabase
    .from("sites")
    .insert({ user_id: user.id, website_id: randomUUID(), name: "My Website" })
    .select("id, name, website_id, domain, created_at")
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ site: created });
}

export async function PUT(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, domain } = body as { name?: string; domain?: string };

  const { data, error } = await supabase
    .from("sites")
    .update({ ...(name !== undefined && { name }), ...(domain !== undefined && { domain }) })
    .eq("user_id", user.id)
    .select("id, name, website_id, domain, created_at")
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ site: data });
}
