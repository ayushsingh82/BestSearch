import { createClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ actions: [] });

    const url = new URL(req.url);
    const target_brand = url.searchParams.get("target_brand");

    let query = supabase
      .from("tracked_actions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (target_brand) query = query.eq("target_brand", target_brand);

    const { data } = await query;
    return Response.json({ actions: data ?? [] });
  } catch {
    return Response.json({ actions: [] });
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { target_brand, engine, action_text, rank_before } = body as {
      target_brand?: string;
      engine?: string;
      action_text?: string;
      rank_before?: number;
    };

    if (!target_brand || !action_text) {
      return Response.json({ error: "target_brand and action_text required" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("tracked_actions")
      .insert({ user_id: user.id, target_brand, engine: engine ?? "general", action_text, rank_before: rank_before ?? null })
      .select("id")
      .single();

    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ id: data.id });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
