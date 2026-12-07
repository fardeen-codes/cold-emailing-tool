'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'For candidates', href: '#for-candidates' },
  { label: 'About', href: '#about' },
];

export function LandingNavbar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled ? 'pt-2.5 px-3 sm:px-6' : 'pt-0 px-0'
      )}
    >
      <div
        className={cn(
          'mx-auto flex h-14 items-center justify-between transition-all duration-300',
          scrolled
            ? 'max-w-5xl rounded-2xl border border-slate-200/85 bg-white/88 px-4 sm:px-5 shadow-[0_8px_28px_-10px_rgba(15,23,42,0.1)] backdrop-blur-xl'
            : 'max-w-6xl border-b border-slate-200/60 bg-white/65 px-4 sm:px-6 backdrop-blur-md'
        )}
      >
        {/* Left: Bespoke Brand Mark + Wordmark */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-white shadow-[0_1px_2px_rgba(15,23,42,0.2)] transition-transform duration-200 group-hover:scale-[1.04]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="M13 5l7 7-7 7" />
            </svg>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-slate-950">
              FounderConnect
            </span>
            <span className="rounded-md border border-emerald-200/80 bg-emerald-50/90 px-1.5 py-[1px] text-[10px] font-semibold tracking-wide text-emerald-700">
              AI
            </span>
          </div>
        </Link>

        {/* Center: Pill Navigation with Sliding Hover Highlight */}
        <nav
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden md:flex items-center gap-1 rounded-full border border-slate-200/70 bg-slate-50/70 p-1"
        >
          {NAV_LINKS.map((link) => {
            const isHovered = hoveredHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHoveredHref(link.href)}
                className="relative px-3.5 py-1 text-[13px] font-medium text-slate-600 hover:text-slate-950 transition-colors"
              >
                {isHovered && (
                  <motion.span
                    layoutId="landing-nav-hover"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] -z-10"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right: Auth CTAs */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="group inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 text-[13px] font-medium text-white shadow-[0_1px_2px_rgba(15,23,42,0.15),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-slate-800 active:scale-[0.98] transition-all"
            >
              Dashboard
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login?mode=login"
                className="inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/login?mode=signup"
                className="group inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 text-[13px] font-medium text-white shadow-[0_1px_2px_rgba(15,23,42,0.15),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-slate-800 active:scale-[0.98] transition-all"
              >
                Get started
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden mx-3 mt-2 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-lg backdrop-blur-xl space-y-3"
          >
            <nav className="flex flex-col space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100/80 hover:text-slate-950 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-2.5 border-t border-slate-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white"
                >
                  Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login?mode=login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/login?mode=signup"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white"
                  >
                    Get started
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
