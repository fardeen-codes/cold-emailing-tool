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
            ? 'max-w-5xl rounded-2xl border border-zinc-200/90 bg-white/95 px-4 sm:px-5 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.45)] backdrop-blur-xl'
            : 'max-w-6xl border-b border-transparent bg-transparent px-4 sm:px-6'
        )}
      >
        {/* Left: Bespoke Geometric Connection Mark + Wordmark */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className={cn(
              'h-5 w-5 transition-transform duration-200 group-hover:scale-105',
              scrolled ? 'text-zinc-950' : 'text-zinc-100'
            )}
          >
            <circle cx="6.5" cy="17.5" r="2.75" stroke="currentColor" strokeWidth="2" />
            <circle cx="17.5" cy="6.5" r="2.75" fill="currentColor" />
            <path
              d="M8.6 15.4L15.4 8.6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M7 7.5C10.5 7.5 16.5 13.5 16.5 17"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeOpacity="0.4"
            />
          </svg>
          <span
            className={cn(
              'text-[15px] font-semibold tracking-[-0.025em] transition-colors',
              scrolled ? 'text-zinc-950' : 'text-zinc-50'
            )}
          >
            FounderConnect
          </span>
        </Link>

        {/* Center: Pill Navigation with Sliding Hover Highlight */}
        <nav
          onMouseLeave={() => setHoveredHref(null)}
          className={cn(
            'hidden md:flex items-center gap-1 rounded-full border p-1 transition-colors',
            scrolled
              ? 'border-zinc-200/80 bg-zinc-100/80'
              : 'border-zinc-800 bg-zinc-900/70'
          )}
        >
          {NAV_LINKS.map((link) => {
            const isHovered = hoveredHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHoveredHref(link.href)}
                className={cn(
                  'relative px-3.5 py-1 text-[13px] font-medium transition-colors',
                  isHovered
                    ? 'text-white'
                    : scrolled
                      ? 'text-zinc-600'
                      : 'text-zinc-400'
                )}
              >
                {isHovered && (
                  <motion.span
                    layoutId="landing-nav-hover"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={cn(
                      'absolute inset-0 rounded-full -z-10',
                      scrolled ? 'bg-zinc-900 shadow-sm' : 'bg-zinc-800/90'
                    )}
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
              className={cn(
                'group inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium active:scale-[0.98] transition-all',
                scrolled
                  ? 'bg-zinc-950 text-white hover:bg-zinc-800'
                  : 'bg-zinc-100 text-zinc-950 hover:bg-white'
              )}
            >
              Dashboard
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login?mode=login"
                className={cn(
                  'inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium transition-colors',
                  scrolled
                    ? 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900'
                )}
              >
                Log in
              </Link>
              <Link
                href="/login?mode=signup"
                className={cn(
                  'group inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium active:scale-[0.98] transition-all',
                  scrolled
                    ? 'bg-zinc-950 text-white hover:bg-zinc-800'
                    : 'bg-zinc-100 text-zinc-950 hover:bg-white'
                )}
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
          className={cn(
            'md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
            scrolled
              ? 'border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
          )}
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
            className="md:hidden mx-3 mt-2 rounded-2xl border border-zinc-200 bg-white/95 p-4 shadow-2xl backdrop-blur-xl space-y-3"
          >
            <nav className="flex flex-col space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-2.5 border-t border-zinc-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white"
                >
                  Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login?mode=login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/login?mode=signup"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white"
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
