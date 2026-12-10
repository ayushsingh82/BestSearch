"use client";

import { useEffect, useMemo, useState } from "react";

type TrackedAction = {
  id: string;
  target_brand: string;
  engine: string;
  action_text: string;
  marked_done: boolean;
  done_at: string | null;
  created_at: string;
};

type StatusFilter = "all" | "pending" | "done";

export default function ActionsPage() {
  const [actions, setActions] = useState<TrackedAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [brandFilter, setBrandFilter] = useState<string>("all");

  const refresh = () => {
    setLoading(true);
    fetch("/api/actions")
      .then((r) => r.json())
      .then((d) => setActions(d.actions ?? []))
      .catch(() => setActions([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, []);

  const brands = useMemo(
    () => Array.from(new Set(actions.map((a) => a.target_brand))).sort(),
    [actions]
  );

  const filtered = actions.filter((a) => {
    if (status === "pending" && a.marked_done) return false;
    if (status === "done" && !a.marked_done) return false;
    if (brandFilter !== "all" && a.target_brand !== brandFilter) return false;
    return true;
  });

  const toggle = async (a: TrackedAction) => {
    const nowDone = !a.marked_done;
    setActions((prev) => prev.map((x) => (x.id === a.id ? { ...x, marked_done: nowDone } : x)));
    await fetch(`/api/actions/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marked_done: nowDone }),
    }).catch(() => {});
  };

  const remove = async (a: TrackedAction) => {
    setActions((prev) => prev.filter((x) => x.id !== a.id));
    await fetch(`/api/actions/${a.id}`, { method: "DELETE" }).catch(() => {});
  };

  const pendingCount = actions.filter((a) => !a.marked_done).length;

  return (
    <div className="min-h-screen">
      <div className="max-w-[1200px] mx-auto px-5 py-8 md:px-8">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
              Actions
            </h1>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
              Every GEO recommendation you&apos;ve tracked, across every scan. {pendingCount} pending.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 border border-[var(--border)]">
              {(["all", "pending", "done"] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`font-ibm-mono text-[11px] tracking-[1px] uppercase px-3 py-2 transition-colors ${
                    status === s
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {brands.length > 1 && (
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="h-[36px] px-3 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[12px] text-[var(--foreground)]"
              >
                <option value="all">All brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            )}
          </div>

          {loading ? (
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">Loading…</p>
          ) : filtered.length === 0 ? (
            <div className="border border-[var(--border)] bg-[var(--card)] p-8 text-center">
              <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">
                {actions.length === 0
                  ? "No actions tracked yet. Run a scan in Overview and mark recommendations to track them here."
                  : "No actions match this filter."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map((a) => (
                <div
                  key={a.id}
                  className={`p-4 border flex items-start justify-between gap-4 transition-colors ${
                    a.marked_done ? "border-[var(--accent)] bg-[var(--secondary)]" : "border-[var(--border)] bg-[var(--card)]"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-ibm-mono text-[10px] tracking-[1px] px-2 py-[2px] border border-[var(--border)] text-[var(--muted-foreground)]">
                        {a.target_brand}
                      </span>
                      <span className="font-ibm-mono text-[10px] tracking-[1px] px-2 py-[2px] border border-[var(--border)] text-[var(--muted-foreground)]">
                        {a.engine.toUpperCase()}
                      </span>
                      <span className="font-ibm-mono text-[10px] text-[var(--muted-foreground)]">
                        {new Date(a.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                    </div>
                    <p className={`font-grotesk text-[13px] ${a.marked_done ? "line-through text-[var(--muted-foreground)]" : "text-[var(--foreground)]"}`}>
                      {a.action_text}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggle(a)}
                      className={`font-ibm-mono text-[10px] tracking-[1px] px-2 py-1 border transition-colors ${
                        a.marked_done
                          ? "border-[var(--accent)] text-[var(--accent)] hover:border-red-700 hover:text-red-400"
                          : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      }`}
                    >
                      {a.marked_done ? "✓ Done" : "Mark done"}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(a)}
                      className="font-ibm-mono text-[10px] tracking-[1px] px-2 py-1 border border-[var(--border)] text-[var(--muted-foreground)] hover:border-red-700 hover:text-red-400 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
