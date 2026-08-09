const BASE_URL = (process.env.BESTSEARCH_API_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const API_KEY = process.env.BESTSEARCH_API_KEY;

/**
 * Structured error every tool can hand back to the calling agent with enough
 * context to decide whether to retry, back off, or give up — not just an HTTP code.
 */
export class BestSearchApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly retryable: boolean,
    public readonly retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "BestSearchApiError";
  }

  toToolResult() {
    return {
      error: {
        code: this.code,
        message: this.message,
        retryable: this.retryable,
        ...(this.retryAfterSeconds != null ? { retry_after_seconds: this.retryAfterSeconds } : {}),
      },
    };
  }
}

function codeForStatus(status: number): string {
  if (status === 402) return "QUOTA_EXCEEDED";
  if (status === 404) return "NOT_FOUND";
  if (status === 422) return "UNPROCESSABLE";
  if (status === 429) return "RATE_LIMITED";
  if (status === 503) return "SERVICE_UNAVAILABLE";
  if (status >= 500) return "SERVER_ERROR";
  if (status >= 400) return "BAD_REQUEST";
  return "UNKNOWN";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (API_KEY) headers["x-api-key"] = API_KEY;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  } catch (err) {
    throw new BestSearchApiError(
      "NETWORK_ERROR",
      `Could not reach BestSearch API at ${BASE_URL}${path}: ${(err as Error).message}`,
      0,
      true
    );
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    // /api/scan returns { error: "string" }; newer routes return { error: { code, message } }.
    const rawError = body?.error;
    const code = typeof rawError === "object" && rawError?.code ? rawError.code : codeForStatus(res.status);
    const message =
      typeof rawError === "string"
        ? rawError
        : typeof rawError === "object" && rawError?.message
          ? rawError.message
          : `Request to ${path} failed with status ${res.status}`;
    const retryAfterHeader = res.headers.get("retry-after");
    const retryAfterSeconds = retryAfterHeader ? Number(retryAfterHeader) : undefined;
    throw new BestSearchApiError(
      code,
      message,
      res.status,
      res.status === 429 || res.status >= 500,
      retryAfterSeconds
    );
  }

  return body as T;
}

export type ScanEngineLeaderboard = { name: string; score: number }[];

export type GlobalLeaderboardEntry = {
  name: string;
  score: number;
  mentions: number;
  engines: number;
  negative_mentions: number;
  neutral_mentions: number;
};

export type ConsensusLeaderboardEntry = { name: string; consensus_score: number; engines_count: number };

export type ScanResponse = {
  scan_id?: string;
  query: string;
  engines: Record<string, ScanEngineLeaderboard>;
  global_leaderboard: GlobalLeaderboardEntry[];
  consensus_leaderboard: ConsensusLeaderboardEntry[];
  query_variations_used: string[];
  total_queries_run: number;
  total_responses: number;
  volatility?: { volatility_index: number; stability_label: string };
  citation_intelligence?: unknown;
};

export type Recommendation = { engine: string; priority: "high" | "medium" | "low"; action: string; why: string };

export type RecommendationsResponse = {
  scan_id: string;
  query: string;
  target: string | null;
  target_found: boolean;
  ranking_explanation: string[];
  target_insight: unknown;
  leader: { name: string; global_rank: number | null; global_score: number } | null;
  recommendations: Recommendation[];
};

export const bestSearchClient = {
  runScan(body: {
    query: string;
    engines: string[];
    target_brand?: string;
    force_refresh?: boolean;
    location?: string;
  }): Promise<ScanResponse> {
    return request<ScanResponse>("/api/scan", { method: "POST", body: JSON.stringify(body) });
  },

  getRecommendations(scanId: string, target?: string): Promise<RecommendationsResponse> {
    const qs = target ? `?target=${encodeURIComponent(target)}` : "";
    return request<RecommendationsResponse>(`/api/scan/${encodeURIComponent(scanId)}/recommendations${qs}`);
  },
};
