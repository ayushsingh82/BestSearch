"use client";

import Link from "next/link";
import { useState } from "react";

const navLinks = [
  "Platform",
  "Resources",
  "Solutions",
  "Enterprise",
  "Career",
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b-[0.5px] border-white/50 bg-black text-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Left: Brand */}
          <Link
            href="/"
            className="font-serif text-xl font-semibold text-white/90"
          >
            BestSearch
          </Link>

          {/* Center: Nav options - desktop only */}
          <div className="absolute left-1/2 hidden -translate-x-1/2 gap-8 md:flex">
            {navLinks.map((label) => (
              <Link
                key={label}
                href="#"
                className="text-sm text-white/80 transition hover:text-white"
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right: Desktop - Login & Get Started */}
          <div className="hidden items-center gap-6 md:flex">
            <Link
              href="#"
              className="text-base font-medium text-white/90 transition hover:text-white"
            >
              Login
            </Link>
            <Link
              href="#"
              className="rounded-md bg-white px-4 py-2 text-base font-medium text-black transition hover:bg-white/90"
            >
              Get Started
            </Link>
          </div>

          {/* Right: Mobile - Menu button & Get Started */}
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex flex-col gap-1.5 p-2 text-white/90"
              aria-label="Open menu"
            >
              <span className="h-0.5 w-5 bg-current" />
              <span className="h-0.5 w-5 bg-current" />
              <span className="h-0.5 w-5 bg-current" />
            </button>
            <Link
              href="#"
              className="rounded-md bg-white px-3 py-2 text-sm font-medium text-black transition hover:bg-white/90"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile menu modal */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 md:hidden"
          onClick={() => setMenuOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setMenuOpen(false)}
          role="button"
          tabIndex={0}
          aria-label="Close menu"
        />
      )}
      <div
        className={`fixed right-0 top-0 z-[70] h-full w-72 max-w-[85vw] border-l border-white/20 bg-black px-6 py-6 pt-20 transition-transform duration-200 md:hidden ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          className="absolute right-4 top-4 text-2xl text-white/90"
          aria-label="Close menu"
        >
          ×
        </button>
        <nav className="flex flex-col gap-1">
          {navLinks.map((label) => (
            <Link
              key={label}
              href="#"
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-3 py-3 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              {label}
            </Link>
          ))}
          <div className="my-2 border-t border-white/20" />
          <Link
            href="#"
            onClick={() => setMenuOpen(false)}
            className="rounded-md px-3 py-3 text-sm font-medium text-white/90 transition hover:bg-white/10 hover:text-white"
          >
            Login
          </Link>
        </nav>
      </div>
    </>
  );
}
