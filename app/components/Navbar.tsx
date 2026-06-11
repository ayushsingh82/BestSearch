"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User, Session, AuthChangeEvent } from "@supabase/supabase-js";

const links: { label: string; section: string }[] = [];

const routeLinks = [
  { label: "DASHBOARD", href: "/dashboard" },
  { label: "AEO", href: "/aeo" },
];

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function Navbar() {
  const [scrolled, setScrolled]           = useState(false);
  const [active, setActive]               = useState("");
  const [menuOpen, setMenuOpen]           = useState(false);
  const [user, setUser]                   = useState<User | null>(null);
  const [isDark, setIsDark]               = useState(true);
  const router = useRouter();

  /* ── theme ── */
  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    const dark = stored !== "light";
    setIsDark(dark);
    document.documentElement.classList.toggle("light", !dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("light", !next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  /* ── auth ── */
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user: u } }: { data: { user: User | null } }) =>
      setUser(u)
    );
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
        setUser(session?.user ?? null);
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  /* ── scroll detection ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── active section via IntersectionObserver ── */
  useEffect(() => {
    const ids = links.map((l) => l.section).filter(Boolean);
    const obs: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const o = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id); },
        { rootMargin: "-35% 0px -60% 0px" }
      );
      o.observe(el);
      obs.push(o);
    });

    return () => obs.forEach((o) => o.disconnect());
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: "var(--background)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="flex items-center justify-between h-[60px] px-6 md:px-[48px] max-w-[1400px] mx-auto">

        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-[10px] shrink-0 group">
          <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg" className="group-hover:scale-105 transition-transform">
            {/* Rounded square base like Telegram */}
            <rect width="34" height="34" rx="9" fill="var(--accent)" />
            {/* Paper-plane / send arrow — clean Telegram style */}
            <path d="M6 17L28 8L19 28L16 21L6 17Z" fill="white" />
            <path d="M16 21L17.5 19.5L19 28L16 21Z" fill="white" opacity="0.55" />
            {/* Search lens — small, bottom-right corner of the arrow */}
            <circle cx="22.5" cy="22.5" r="4" fill="var(--accent)" />
            <circle cx="22.5" cy="22.5" r="2.6" fill="none" stroke="white" strokeWidth="1.5" />
            <line x1="24.3" y1="24.3" x2="26" y2="26" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="font-grotesk text-[16px] font-bold text-[var(--foreground)] tracking-[2.5px]">
            BestSearch
          </span>
        </Link>

        {/* ── Desktop nav ── */}
        <nav className="hidden md:flex items-center gap-[36px]">
          {routeLinks.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="font-ibm-mono text-[12px] tracking-[1.5px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* ── Desktop CTA ── */}
        <div className="hidden md:flex items-center gap-[14px]">
          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex items-center justify-center w-[34px] h-[34px] border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--foreground)] transition-colors"
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className="font-ibm-mono text-[12px] text-[var(--foreground)]/80 tracking-[1.5px] hover:text-[var(--foreground)] transition-colors"
              >
                DASHBOARD
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] tracking-[1.5px] px-[18px] py-[9px] hover:opacity-90 transition-opacity"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="font-ibm-mono text-[12px] text-[var(--foreground)]/80 tracking-[1.5px] hover:text-[var(--foreground)] transition-colors"
              >
                LOG IN
              </Link>
              <Link
                href="/login"
                className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] tracking-[1.5px] px-[18px] py-[9px] hover:bg-[var(--foreground)] transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* ── Mobile burger ── */}
        <button
          className="md:hidden flex flex-col gap-[5px] p-2 -mr-2"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span
            className="block w-[20px] h-[1.5px] bg-[var(--foreground)] transition-transform duration-200 origin-center"
            style={{ transform: menuOpen ? "translateY(6.5px) rotate(45deg)" : "none" }}
          />
          <span
            className="block w-[20px] h-[1.5px] bg-[var(--foreground)] transition-opacity duration-200"
            style={{ opacity: menuOpen ? 0 : 1 }}
          />
          <span
            className="block w-[20px] h-[1.5px] bg-[var(--foreground)] transition-transform duration-200 origin-center"
            style={{ transform: menuOpen ? "translateY(-6.5px) rotate(-45deg)" : "none" }}
          />
        </button>
      </div>

      {/* ── Mobile drawer ── */}
      <div
        className="md:hidden overflow-hidden transition-all duration-300"
        style={{
          maxHeight:    menuOpen ? "400px" : "0px",
          background:   "var(--background)",
          backdropFilter: "blur(14px)",
          borderBottom: menuOpen ? "1px solid var(--border)" : "none",
        }}
      >
        <nav className="flex flex-col px-6 py-5 gap-0">
          {routeLinks.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 w-full font-ibm-mono text-[14px] tracking-[2px] py-[14px] border-b border-[var(--border)] text-[var(--foreground)]"
            >
              <span className="w-[4px] h-[4px] rounded-full bg-[var(--border)] shrink-0" />
              {label}
            </Link>
          ))}
          <div className="flex flex-col gap-[10px] pt-5">
            {/* Mobile theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-3 font-ibm-mono text-[13px] tracking-[1.5px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
              {isDark ? "Light mode" : "Dark mode"}
            </button>

            {user ? (
              <>
                <Link href="/dashboard" className="font-ibm-mono text-[14px] text-[var(--foreground)]/80 tracking-[1.5px]" onClick={() => setMenuOpen(false)}>DASHBOARD</Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] tracking-[1.5px] px-[18px] py-[11px] text-center hover:opacity-90 transition-colors"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="font-ibm-mono text-[14px] text-[var(--foreground)]/80 tracking-[1.5px]" onClick={() => setMenuOpen(false)}>LOG IN</Link>
                <Link
                  href="/login"
                  className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] tracking-[1.5px] px-[18px] py-[11px] text-center hover:bg-[var(--foreground)] transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
