'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  Minus,
  ShieldCheck,
} from 'lucide-react';
import { MotionReveal } from '@/components/ui/motion';

const STEPS = [
  {
    num: '01',
    title: 'Build Your Profile',
    description: 'Upload your resume or add your professional background.',
  },
  {
    num: '02',
    title: 'Discover Your Matches',
    description:
      'Explore founders and startups that align with your professional interests.',
  },
  {
    num: '03',
    title: 'Start the Conversation',
    description:
      'Review your AI-generated personalized email and take control of your outreach.',
  },
];

const AUDIENCES = [
  {
    icon: Code2,
    title: 'Software Engineers',
    description:
      'Connect directly with technical founders building products that match your engineering stack.',
  },
  {
    icon: Cpu,
    title: 'AI & Machine Learning Engineers',
    description:
      'Discover early-stage Indian AI labs and applied-ML teams shipping real models into production.',
  },
  {
    icon: GraduationCap,
    title: 'Fresh Graduates',
    description:
      'Stand out with projects, skills, and genuine curiosity instead of getting filtered out by automated portals.',
  },
  {
    icon: Layers,
    title: 'Product Builders',
    description:
      'Reach founding teams who value end-to-end ownership, product sense, and fast execution.',
  },
];

const COMPARISON_ROWS = [
  {
    portal: 'Apply to generic job listings.',
    fc: 'Discover companies proactively.',
  },
  {
    portal: 'Compete with hundreds of applicants.',
    fc: 'Identify relevant founders.',
  },
  {
    portal: 'Limited direct founder access.',
    fc: 'Understand professional compatibility.',
  },
  {
    portal: 'Generic application processes.',
    fc: 'Start personalized conversations.',
  },
];

const TRUST_COMMITMENTS = [
  'Your professional profile remains under your control.',
  'You review and edit every generated email.',
  'No automatic bulk emailing.',
  'No outreach is sent without your explicit action.',
  'Founder information is sourced from publicly available professional information.',
  'Missing or unverified contact details are clearly identified.',
];

export function DetailsAndFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* 8. HOW IT WORKS */}
      <section id="how-it-works" className="py-20 sm:py-28 border-t border-zinc-800/80 bg-[#0b0b0e]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-14">
          <MotionReveal className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-50">
              Three steps. Better conversations.
            </h2>
          </MotionReveal>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-4 left-0 right-0 h-px bg-zinc-800"
            />
            {STEPS.map((step, idx) => (
              <MotionReveal key={step.num} delay={idx * 0.08} className="relative space-y-3">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 font-mono text-xs font-semibold text-amber-400">
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold text-zinc-100 pt-1">{step.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{step.description}</p>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. WHO IS IT FOR? */}
      <section id="for-candidates" className="py-20 sm:py-28 border-t border-zinc-800/80 bg-[#09090b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <MotionReveal className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
                For Candidates
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-50 leading-tight">
                Built for the next generation of builders.
              </h2>
            </MotionReveal>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10">
              {AUDIENCES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <MotionReveal key={item.title} delay={idx * 0.05} className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-amber-400 shrink-0" />
                      <h3 className="text-base font-semibold text-zinc-100">{item.title}</h3>
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed">{item.description}</p>
                  </MotionReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 10. DIFFERENTIATION */}
      <section className="py-20 sm:py-28 border-t border-zinc-800/80 bg-[#0b0b0e]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-12">
          <MotionReveal className="text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
              Why FounderConnect AI
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-50">
              Not another job portal.
            </h2>
          </MotionReveal>

          <MotionReveal className="rounded-2xl border border-zinc-800 overflow-hidden bg-[#111114]">
            <div className="grid grid-cols-2 border-b border-zinc-800 bg-zinc-900/60 text-xs font-semibold uppercase tracking-wider">
              <div className="px-6 py-4 text-zinc-400">Traditional job portals</div>
              <div className="px-6 py-4 text-amber-400 border-l border-zinc-800">
                FounderConnect AI
              </div>
            </div>
            <div className="divide-y divide-zinc-800/80">
              {COMPARISON_ROWS.map((row) => (
                <div key={row.fc} className="grid grid-cols-1 sm:grid-cols-2 text-sm">
                  <div className="px-6 py-4 flex items-center gap-2.5 text-zinc-500">
                    <Minus className="h-4 w-4 text-zinc-600 shrink-0" />
                    <span>{row.portal}</span>
                  </div>
                  <div className="px-6 py-4 flex items-center gap-2.5 text-zinc-100 font-medium sm:border-l border-t sm:border-t-0 border-zinc-800/80 bg-amber-400/[0.03]">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{row.fc}</span>
                  </div>
                </div>
              ))}
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 11. PRIVACY AND TRUST */}
      <section id="about" className="py-20 sm:py-28 border-t border-zinc-800/80 bg-[#09090b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <MotionReveal className="lg:col-span-5 space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                Privacy & Trust
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-50 leading-tight">
                Your profile. Your decisions. Your outreach.
              </h2>
            </MotionReveal>

            <div className="lg:col-span-7 divide-y divide-zinc-800/80 border-y border-zinc-800/80">
              {TRUST_COMMITMENTS.map((item, idx) => (
                <MotionReveal
                  key={item}
                  delay={idx * 0.04}
                  className="py-4 flex items-center gap-3 text-sm text-zinc-300"
                >
                  <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. FINAL CTA SECTION */}
      <section className="py-20 sm:py-24 border-t border-zinc-800/80 bg-[#0d0d10]">
        <MotionReveal className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-[-0.025em] leading-tight text-zinc-50 text-balance">
            Your next opportunity starts with a conversation.
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-zinc-400 leading-relaxed">
            Discover startups that match your ambitions. Find the right people. Make your introduction count.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/login?mode=signup"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-zinc-50 px-6 text-sm font-medium text-zinc-950 hover:bg-white active:scale-[0.985] transition-all"
            >
              Get Started — It’s Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#product"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 px-6 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Explore the Product
            </a>
          </div>
        </MotionReveal>
      </section>

      {/* 13. FOOTER */}
      <footer className="border-t border-zinc-800/80 bg-[#09090b] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-zinc-200">
                  <circle cx="6.5" cy="17.5" r="2.75" stroke="currentColor" strokeWidth="2" />
                  <circle cx="17.5" cy="6.5" r="2.75" fill="currentColor" />
                  <path
                    d="M8.6 15.4L15.4 8.6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="text-sm font-semibold tracking-tight text-zinc-100">
                  FounderConnect
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                Making meaningful startup connections easier.
              </p>
            </div>

            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-400">
              <a href="#product" className="hover:text-zinc-100 transition-colors">
                Product
              </a>
              <a href="#how-it-works" className="hover:text-zinc-100 transition-colors">
                How It Works
              </a>
              <a href="#about" className="hover:text-zinc-100 transition-colors">
                About
              </a>
              <a href="#about" className="hover:text-zinc-100 transition-colors">
                Privacy
              </a>
              <Link href="/login?mode=login" className="hover:text-zinc-100 transition-colors">
                Terms
              </Link>
              <Link href="/login?mode=signup" className="hover:text-zinc-100 transition-colors">
                Contact
              </Link>
            </nav>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-500">
            <p>© {currentYear} FounderConnect AI. All rights reserved.</p>
            <p>Built for Indian startup discovery & thoughtful outreach.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
