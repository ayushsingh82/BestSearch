// Thin Reddit HTTP client. Prefers the official OAuth "app-only" (client
// credentials) flow when REDDIT_CLIENT_ID/REDDIT_CLIENT_SECRET are set —
// this is Reddit's documented way to get read-only API access without a
// user login: https://www.reddit.com/dev/api
//
// Without credentials, falls back to the public unauthenticated .json
// endpoints (fine for light/dev use, stricter rate limits, no SLA).
//
// This client is READ-ONLY by design. There is no submit/comment/vote
// method here — BestSearch drafts reply suggestions for a human to review
// and post themselves, it does not post to Reddit on a user's behalf.

const USER_AGENT = "web:bestsearch-geo:v1.0 (by /u/bestsearch_app)";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;

  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) return null;
  const data = await res.json();
  if (!data.access_token) return null;

  cachedToken = { value: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
  return cachedToken.value;
}

/** GET a Reddit API path (e.g. "/search") with query params. Returns parsed JSON or null on failure. */
export async function redditGet(
  path: string,
  params: Record<string, string | number>
): Promise<unknown | null> {
  const token = await getAccessToken();
  const base = token ? "https://oauth.reddit.com" : "https://www.reddit.com";
  const suffix = token ? "" : ".json";

  const url = new URL(`${base}${path}${suffix}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent": USER_AGENT,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    // Reddit's public JSON endpoints are cached hard by CDNs; avoid stale hits.
    cache: "no-store",
  });

  if (!res.ok) return null;
  return res.json();
}
