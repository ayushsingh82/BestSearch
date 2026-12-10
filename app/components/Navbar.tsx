"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User, Session, AuthChangeEvent } from "@supabase/supabase-js";

const links: { label: string; section: string }[] = [];

type NavLink = { label: string; href: string };

const menus: { label: string; items: NavLink[] }[] = [
  {
    label: "Product",
    items: [
      { label: "Features", href: "/#features" },
      { label: "Why GEO-native", href: "/#comparison" },
      { label: "Product tour", href: "/#showcase" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "Blog", href: "/blog" },
      { label: "FAQ", href: "/#faq" },
      // { label: "Docs", href: "/docs" },
    ],
  },
];

const routeLinks: NavLink[] = [{ label: "Pricing", href: "/#pricing" }];

function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function Navbar() {
  const [scrolled, setScrolled]           = useState(false);
  const [active, setActive]               = useState("");
  const [menuOpen, setMenuOpen]           = useState(false);
  const [user, setUser]                   = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();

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

  // The dashboard has its own sidebar instead
  if (pathname.startsWith("/dashboard")) return null;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 pt-3">
      <div className="lb-nav max-w-[1140px] mx-auto">
      <div className="flex items-center justify-between h-[52px] pl-[18px] pr-[8px]">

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
          <span className="font-grotesk text-[16px] font-bold text-[var(--foreground)] ">
            BestSearch
          </span>
        </Link>

        {/* ── Desktop nav ── */}
        <nav className="hidden md:flex items-center gap-[36px]">
          {menus.map((menu) => (
            <div key={menu.label} className="relative group">
              <button type="button" className="flex items-center gap-1 py-3 text-[14px] text-[var(--foreground)] group-hover:text-[var(--accent)]">
                {menu.label}
                <span aria-hidden="true" className="text-[10px]">▾</span>
              </button>
              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 absolute left-1/2 -translate-x-1/2 top-full min-w-[200px] p-2 flex flex-col bg-[var(--card)] border border-[var(--border)] shadow-sm">
                {menu.items.map((item) => (
                  <Link key={item.label} href={item.href} className="px-3 py-2 text-[14px] text-[var(--foreground)] hover:bg-[var(--secondary)]">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          {routeLinks.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="text-[14px] text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* ── Desktop CTA ── */}
        <div className="hidden md:flex items-center gap-[14px]">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="text-[14px] text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
              >
                DASHBOARD
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] px-[18px] py-[8px] hover:opacity-90 transition-opacity"
              >
                Log out
              </button>
            </>
          ) : (
            <>
            <Link href="/login" className="text-[14px] text-[var(--foreground)] hover:text-[var(--accent)]">
              Log in
            </Link>
            <Link
              href="/dashboard"
              className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] px-[18px] py-[8px] hover:bg-[var(--foreground)] transition-colors"
            >
              Get Started
            </Link>
            </>
          )}
        </div>

        {/* ── Mobile burger ── */}
        <button
          className="md:hidden flex flex-col gap-[5px] p-2"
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
          maxHeight:    menuOpen ? "520px" : "0px",
        }}
      >
        <nav className="flex flex-col px-6 py-5 gap-0">
          {[...menus.flatMap((m) => m.items), ...routeLinks].map(({ label, href }) => (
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
            {user ? (
              <>
                <Link href="/dashboard" className="font-ibm-mono text-[14px] text-[var(--foreground)]/80 tracking-[1.5px]" onClick={() => setMenuOpen(false)}>DASHBOARD</Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] px-[18px] py-[11px] text-center hover:opacity-90 transition-colors"
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                href="/dashboard"
                className="font-grotesk text-[13px] font-bold text-[var(--background)] bg-[var(--accent)] px-[18px] py-[11px] text-center hover:bg-[var(--foreground)] transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                Get Started
              </Link>
            )}
          </div>
        </nav>
      </div>
      </div>
    </header>
  );
}
