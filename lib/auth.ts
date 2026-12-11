import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

type Signed = { supabase: SupabaseClient; user: User };

/**
 * The signed-in user, or the error response to return.
 * Fails closed: with no database configured, nobody is let in.
 */
export async function requireUser(): Promise<Signed | Response> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return Response.json({ error: "Sign-in is not configured" }, { status: 503 });
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return Response.json({ error: "Please sign in to continue" }, { status: 401 });
  return { supabase, user: data.user };
}
