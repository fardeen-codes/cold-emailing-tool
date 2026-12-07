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
  Sparkles,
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
      {/* 8. HOW IT WORKS — Connected timeline, zero cards */}
      <section id="how-it-works" className="py-20 sm:py-28 border-t border-slate-200/70 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-14">
          <MotionReveal className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-slate-950">
              Three steps. Better conversations.
            </h2>
          </MotionReveal>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-4 left-0 right-0 h-px bg-slate-200"
            />
            {STEPS.map((step, idx) => (
              <MotionReveal key={step.num} delay={idx * 0.08} className="relative space-y-3">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-200 bg-white font-mono text-xs font-semibold text-emerald-700">
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold text-slate-950 pt-1">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. WHO IS IT FOR? — Clean 2x2 editorial grid, zero cards */}
      <section id="for-candidates" className="py-20 sm:py-28 border-t border-slate-200/70 bg-[#f9fafb]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <MotionReveal className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600">
                For Candidates
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-slate-950 leading-tight">
                Built for the next generation of builders.
              </h2>
            </MotionReveal>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10">
              {AUDIENCES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <MotionReveal key={item.title} delay={idx * 0.05} className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-emerald-600 shrink-0" />
                      <h3 className="text-base font-semibold text-slate-950">{item.title}</h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </MotionReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 10. DIFFERENTIATION — Single unified comparison table */}
      <section className="py-20 sm:py-28 border-t border-slate-200/70 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-12">
          <MotionReveal className="text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600">
              Why FounderConnect AI
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-slate-950">
              Not another job portal.
            </h2>
          </MotionReveal>

          <MotionReveal className="rounded-2xl border border-slate-200/90 overflow-hidden bg-white">
            <div className="grid grid-cols-2 border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider">
              <div className="px-6 py-4 text-slate-500">Traditional job portals</div>
              <div className="px-6 py-4 text-emerald-700 border-l border-slate-200/80">
                FounderConnect AI
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {COMPARISON_ROWS.map((row) => (
                <div key={row.fc} className="grid grid-cols-1 sm:grid-cols-2 text-sm">
                  <div className="px-6 py-4 flex items-center gap-2.5 text-slate-500">
                    <Minus className="h-4 w-4 text-slate-300 shrink-0" />
                    <span>{row.portal}</span>
                  </div>
                  <div className="px-6 py-4 flex items-center gap-2.5 text-slate-900 font-medium sm:border-l border-t sm:border-t-0 border-slate-100 bg-emerald-50/30">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{row.fc}</span>
                  </div>
                </div>
              ))}
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 11. PRIVACY AND TRUST — Open editorial 2-column layout, zero card wrapper */}
      <section id="about" className="py-20 sm:py-28 border-t border-slate-200/70 bg-[#f9fafb]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <MotionReveal className="lg:col-span-5 space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
                Privacy & Trust
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-slate-950 leading-tight">
                Your profile. Your decisions. Your outreach.
              </h2>
            </MotionReveal>

            <div className="lg:col-span-7 divide-y divide-slate-200/70 border-y border-slate-200/70">
              {TRUST_COMMITMENTS.map((item, idx) => (
                <MotionReveal
                  key={item}
                  delay={idx * 0.04}
                  className="py-4 flex items-center gap-3 text-sm text-slate-700"
                >
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. FINAL CTA SECTION */}
      <section className="py-20 sm:py-24 bg-slate-950 text-white">
        <MotionReveal className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-[-0.025em] leading-tight text-balance">
            Your next opportunity starts with a conversation.
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
            Discover startups that match your ambitions. Find the right people. Make your introduction count.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/login?mode=signup"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 text-sm font-medium text-white hover:bg-emerald-500 active:scale-[0.985] transition-all"
            >
              Get Started — It’s Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#product"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-lg border border-slate-700 bg-slate-900/60 px-6 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Explore the Product
            </a>
          </div>
        </MotionReveal>
      </section>

      {/* 13. FOOTER */}
      <footer className="border-t border-slate-200/80 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm font-semibold tracking-tight text-slate-950">
                  FounderConnect AI
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Making meaningful startup connections easier.
              </p>
            </div>

            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <a href="#product" className="hover:text-slate-950 transition-colors">
                Product
              </a>
              <a href="#how-it-works" className="hover:text-slate-950 transition-colors">
                How It Works
              </a>
              <a href="#about" className="hover:text-slate-950 transition-colors">
                About
              </a>
              <a href="#about" className="hover:text-slate-950 transition-colors">
                Privacy
              </a>
              <Link href="/login?mode=login" className="hover:text-slate-950 transition-colors">
                Terms
              </Link>
              <Link href="/login?mode=signup" className="hover:text-slate-950 transition-colors">
                Contact
              </Link>
            </nav>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {currentYear} FounderConnect AI. All rights reserved.</p>
            <p>Built for Indian startup discovery & thoughtful outreach.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
