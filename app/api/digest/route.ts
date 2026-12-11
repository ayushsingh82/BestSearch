// Weekly digest endpoint. Call via a cron job (e.g. Vercel Cron, GitHub Actions).
// Requires RESEND_API_KEY and RESEND_FROM_EMAIL env vars.
// Protected by CRON_SECRET env var — set it, pass as Bearer token.

import { getAdminClient } from "@/lib/supabase/admin";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function POST(req: Request) {
  // Without a secret anyone could send these emails, so refuse
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET not set" }, { status: 503 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL ?? "digest@bestsearch.ai";
  if (!resendKey) {
    return Response.json({ error: "RESEND_API_KEY not set" }, { status: 500 });
  }

  try {
    // Cron has no user session, so this needs the service role
    const supabase = getAdminClient();
    if (!supabase) return Response.json({ error: "SUPABASE_SERVICE_ROLE_KEY not set" }, { status: 503 });

    // Find users who opted in to digest
    const { data: settings } = await supabase
      .from("user_settings")
      .select("user_id, target_brand")
      .eq("email_digest", true);

    if (!settings?.length) return Response.json({ sent: 0 });

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    let sent = 0;

    for (const setting of settings) {
      const { user_id, target_brand } = setting;
      if (!target_brand) continue;

      // Get user email
      const { data: userData } = await supabase.auth.admin.getUserById(user_id);
      const email = userData?.user?.email;
      if (!email) continue;

      // Fetch last 2 scans for this brand to compute delta
      const { data: scans } = await supabase
        .from("scans")
        .select("id, query, created_at")
        .eq("user_id", user_id)
        .eq("target_brand", target_brand)
        .gte("created_at", weekAgo)
        .order("created_at", { ascending: false })
        .limit(5);

      if (!scans?.length) continue;

      const scanList = scans
        .map((s) => `• ${escapeHtml(s.query)} — ${new Date(s.created_at).toLocaleDateString()}`)
        .join("\n");

      const html = `
        <h2>Your weekly BestSearch digest for <strong>${escapeHtml(target_brand)}</strong></h2>
        <p>You ran ${scans.length} scan${scans.length !== 1 ? "s" : ""} this week:</p>
        <pre style="background:#f4f4f4;padding:12px;border-radius:4px">${scanList}</pre>
        <p>Log in to see your full ranking trends and citation intelligence.</p>
        <p style="color:#666;font-size:12px">You're receiving this because you enabled weekly digest.
        <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "https://bestsearch.ai"}/dashboard">Manage settings</a></p>
      `;

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: email,
          subject: `BestSearch weekly digest — ${target_brand}`,
          html,
        }),
      });
      sent++;
    }

    return Response.json({ sent });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
