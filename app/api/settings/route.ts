import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ target_brand: null, slack_webhook_url: null, email_digest: false });

    const { data } = await supabase
      .from("user_settings")
      .select("target_brand, slack_webhook_url, email_digest")
      .eq("user_id", user.id)
      .maybeSingle();

    return Response.json(data ?? { target_brand: null, slack_webhook_url: null, email_digest: false });
  } catch {
    return Response.json({ target_brand: null, slack_webhook_url: null, email_digest: false });
  }
}

export async function PUT(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const patch: Record<string, unknown> = { user_id: user.id, updated_at: new Date().toISOString() };

    if ("target_brand" in body) patch.target_brand = body.target_brand ?? null;
    if ("slack_webhook_url" in body) patch.slack_webhook_url = body.slack_webhook_url ?? null;
    if ("email_digest" in body) patch.email_digest = !!body.email_digest;

    const { error } = await supabase
      .from("user_settings")
      .upsert(patch, { onConflict: "user_id" });

    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
