"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type NavChild = { label: string; disabled?: boolean };

type NavItem = {
  href: string;
  label: string;
  exact?: boolean;
  d: string;
  disabled?: boolean;
  badge?: string;
  children?: NavChild[];
};

function Icon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="transition-transform duration-150"
      style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Home", exact: true, d: "M3 11.5 12 4l9 7.5M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" },
  { href: "/dashboard/overview", label: "Overview", exact: false, d: "M3 12h4l3 8 4-16 3 8h4" },
  { href: "/dashboard/actions", label: "Actions", exact: false, d: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" },
  { href: "/dashboard/sources", label: "Sources", exact: false, d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15Z" },
  { href: "/dashboard/web-analytics", label: "Web Analytics", exact: false, d: "M3 3v18h18M8 17V10m5 7V6m5 11v-4" },
  { href: "/dashboard/llm-analytics", label: "LLM Analytics", exact: false, d: "M12 2a10 10 0 1 0 10 10M12 2v10l7 7M12 2a10 10 0 0 1 8.66 5" },
  {
    href: "/dashboard/reddit-marketing",
    label: "Reddit Marketing",
    exact: false,
    badge: "NEW",
    d: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z",
  },
];

function LogoMark() {
  return (
            <svg width="30" height="30" viewBox="0 0 34 34" fill="none">
              <rect width="34" height="34" rx="9" fill="var(--accent)" />
              <path d="M6 17L28 8L19 28L16 21L6 17Z" fill="white" />
              <circle cx="22.5" cy="22.5" r="4" fill="var(--accent)" />
              <circle cx="22.5" cy="22.5" r="2.6" fill="none" stroke="white" strokeWidth="1.5" />
              <line x1="24.3" y1="24.3" x2="26" y2="26" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    createClient().auth.getUser().then(({ data }: { data: { user: unknown } }) => setSignedIn(!!data.user));
  }, []);

  const logout = async () => {
    await createClient().auth.signOut();
    window.location.href = "/";
  };

  const brand = (
    <Link href="/" className="flex items-center gap-[10px]">
      <LogoMark />
      <span className="text-[17px] font-bold text-[var(--foreground)]">BestSearch</span>
    </Link>
  );

  const nav = (
    <>
      <div className="px-3 pt-4">
        <Link
          href="/dashboard/overview"
          onClick={() => setOpen(false)}
          className="flex items-center justify-center gap-2 w-full h-[38px] bg-[var(--accent)] text-[var(--accent-foreground)] font-grotesk text-[12px] font-bold tracking-[1px] hover:opacity-90 transition-opacity"
        >
          <Icon d="M5 12h14M13 6l6 6-6 6" />
          Track New Prompt
        </Link>
      </div>

      <nav className="flex flex-col gap-1 px-3 py-5">
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const hasChildren = !!item.children?.length;
          const isExpanded = !!expanded[item.href];

          if (item.disabled) {
            return (
              <div key={item.href}>
                <button
                  type="button"
                  onClick={() => hasChildren && setExpanded((p) => ({ ...p, [item.href]: !p[item.href] }))}
                  className="flex items-center gap-3 w-full px-3 py-[9px] font-ibm-mono text-[12px] tracking-[0.5px] text-[var(--muted-foreground)]/50 cursor-default border-l-2 border-transparent"
                >
                  <Icon d={item.d} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="font-ibm-mono text-[9px] tracking-[1px] px-1.5 py-[1px] border border-[var(--border)] text-[var(--muted-foreground)]/70">
                      {item.badge}
                    </span>
                  )}
                  {hasChildren && <ChevronIcon open={isExpanded} />}
                </button>
                {hasChildren && isExpanded && (
                  <div className="flex flex-col ml-6 border-l border-[var(--border)]">
                    {item.children!.map((child) => (
                      <span
                        key={child.label}
                        className="px-3 py-[7px] font-ibm-mono text-[11px] text-[var(--muted-foreground)]/40 cursor-default"
                      >
                        {child.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <div key={item.href}>
              <div className="flex items-center">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex-1 flex items-center gap-3 px-3 py-[9px] font-ibm-mono text-[12px] tracking-[0.5px] transition-colors ${
                    active
                      ? "bg-[var(--secondary)] text-[var(--foreground)] border-l-2 border-[var(--accent)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] border-l-2 border-transparent"
                  }`}
                >
                  <Icon d={item.d} />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="font-ibm-mono text-[9px] tracking-[1px] px-1.5 py-[1px] border border-[var(--accent)]/50 text-[var(--accent)]">
                      {item.badge}
                    </span>
                  )}
                </Link>
                {hasChildren && (
                  <button
                    type="button"
                    onClick={() => setExpanded((p) => ({ ...p, [item.href]: !p[item.href] }))}
                    className="px-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    aria-label={`Toggle ${item.label} sub-items`}
                  >
                    <ChevronIcon open={isExpanded} />
                  </button>
                )}
              </div>
              {hasChildren && isExpanded && (
                <div className="flex flex-col ml-6 border-l border-[var(--border)]">
                  {item.children!.map((child) => (
                    <span
                      key={child.label}
                      className="px-3 py-[7px] font-ibm-mono text-[11px] text-[var(--muted-foreground)] cursor-default"
                    >
                      {child.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="px-3 pb-4 mt-auto flex flex-col gap-1">
        {signedIn && (
          <button type="button" onClick={logout} className="w-full text-left px-3 py-[9px] text-[14px] text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
            Log out
          </button>
        )}
      </div>
      {/* Docs link hidden for now
      <div className="px-3 pb-5 mt-auto">
        <Link
          href="/docs"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 px-3 py-[9px] font-ibm-mono text-[12px] tracking-[0.5px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors border-t border-[var(--border)] pt-4"
        >
          <Icon d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15Z" />
          Docs
        </Link>
      </div>
      */}
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between h-[52px] px-4 border-b border-[var(--border)] bg-[var(--background)]">
        {brand}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle sidebar"
          className="font-ibm-mono text-[11px] tracking-[1px] px-3 py-1.5 border border-[var(--border)] text-[var(--foreground)]"
        >
          {open ? "CLOSE" : "MENU"}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-b border-[var(--border)] bg-[var(--background)] flex flex-col">
          {nav}
        </div>
      )}

      {/* Desktop sidebar: icons only, names show on hover */}
      <aside className="hidden md:flex flex-col items-center gap-1 w-[64px] shrink-0 py-4 border-r border-[var(--border)] bg-[var(--card)] sticky top-0 h-screen">
        <Link href="/" title="BestSearch" aria-label="BestSearch" className="mb-3">
          <LogoMark />
        </Link>
        <Link
          href="/dashboard/overview"
          title="Track New Prompt"
          aria-label="Track New Prompt"
          className="flex items-center justify-center w-10 h-10 mb-2 rounded-[10px] bg-[var(--accent)] text-white hover:opacity-90"
        >
          <Icon d="M12 5v14M5 12h14" />
        </Link>
        <nav className="flex flex-col items-center gap-1">
          {NAV_ITEMS.filter((item) => !item.disabled).map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                className={`flex items-center justify-center w-10 h-10 rounded-[10px] ${
                  active
                    ? "bg-[var(--secondary)] text-[var(--accent)]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
                }`}
              >
                <Icon d={item.d} />
              </Link>
            );
          })}
        </nav>
        {signedIn && (
          <button
            type="button"
            onClick={logout}
            title="Log out"
            aria-label="Log out"
            className="mt-auto flex items-center justify-center w-10 h-10 rounded-[10px] text-[var(--muted-foreground)] hover:bg-[var(--secondary)]"
          >
            <Icon d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </button>
        )}
      </aside>
    </>
  );
}
