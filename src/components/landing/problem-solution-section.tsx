'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Check, Compass, Mail, SlidersHorizontal, Sparkles } from 'lucide-react';
import { MotionReveal } from '@/components/ui/motion';

const PROBLEMS = [
  {
    num: '01',
    title: 'The Application Black Hole',
    description:
      'Thousands of candidates apply through job portals, but their applications rarely reach the right people.',
  },
  {
    num: '02',
    title: 'Finding the Right People Is Hard',
    description:
      'Identifying relevant founders and understanding their companies takes hours of manual research.',
  },
  {
    num: '03',
    title: 'Generic Outreach Gets Ignored',
    description:
      'Copy-pasted cold emails fail to communicate genuine interest or professional compatibility.',
  },
];

const CAPABILITIES = [
  {
    id: 'discover',
    tag: '01 — Discover',
    title: 'Discover the Right Founders',
    description:
      'Find relevant Indian startups and founders based on your skills, interests, experience, and career goals.',
    icon: Compass,
  },
  {
    id: 'compatibility',
    tag: '02 — Compatibility',
    title: 'Understand Your Compatibility',
    description:
      'See why a founder or company is relevant to you through transparent weighted matching.',
    icon: SlidersHorizontal,
  },
  {
    id: 'outreach',
    tag: '03 — Context',
    title: 'Reach Out With Context',
    description:
      'Generate short, authentic, personalized emails based on real professional overlap — never fabricated claims.',
    icon: Mail,
  },
];

export function ProblemSolutionSection() {
  const [activeTab, setActiveTab] = useState<'discover' | 'compatibility' | 'outreach'>('discover');

  return (
    <MotionConfig reducedMotion="user">
      {/* 5. PROBLEM SECTION — Open typographic grid, zero cards */}
      <section className="py-20 sm:py-28 border-t border-slate-200/70 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <MotionReveal className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600">
              The Problem
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-slate-950 leading-tight">
              Great talent shouldn’t have to wait for job listings.
            </h2>
          </MotionReveal>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x md:divide-slate-200/80">
            {PROBLEMS.map((p, idx) => (
              <MotionReveal
                key={p.num}
                delay={idx * 0.07}
                className="md:px-8 first:md:pl-0 last:md:pr-0 space-y-3"
              >
                <span className="block font-mono text-xs font-semibold text-amber-600">
                  {p.num}
                </span>
                <h3 className="text-lg font-semibold tracking-tight text-slate-950">
                  {p.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{p.description}</p>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6 & 7. INTERACTIVE SOLUTION & PRODUCT SHOWCASE — Linear-style split view */}
      <section id="product" className="py-20 sm:py-28 border-t border-slate-200/70 bg-[#f9fafb]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-14">
          <MotionReveal className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600">
              The Product
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-slate-950 leading-tight">
              From your profile to a meaningful conversation.
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Meet the smarter way to build professional connections.
            </p>
          </MotionReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Interactive Stage Selectors (no cards, crisp left border indicator) */}
            <div className="lg:col-span-5 divide-y divide-slate-200/70 border-y border-slate-200/70">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                const isActive = activeTab === cap.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() =>
                      setActiveTab(cap.id as 'discover' | 'compatibility' | 'outreach')
                    }
                    className={`relative w-full text-left py-6 pl-5 pr-3 transition-colors ${
                      isActive ? 'bg-white/70' : 'hover:bg-white/40'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="showcase-active-bar"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute left-0 top-0 bottom-0 w-[2px] bg-emerald-600"
                      />
                    )}
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 mb-1.5">
                      <Icon className="h-3.5 w-3.5" />
                      <span>{cap.tag}</span>
                    </div>
                    <h3
                      className={`text-base font-semibold transition-colors ${
                        isActive ? 'text-slate-950' : 'text-slate-700'
                      }`}
                    >
                      {cap.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {cap.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right: Single Animated Product Stage */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_16px_40px_-15px_rgba(15,23,42,0.08)] overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                  <span className="text-xs font-medium text-slate-700">
                    {activeTab === 'discover' && 'Indian Startup Directory'}
                    {activeTab === 'compatibility' && 'Transparent Match Breakdown'}
                    {activeTab === 'outreach' && 'Grounded Cold Email Composer'}
                  </span>
                  <span className="text-[11px] text-slate-400">Live workflow</span>
                </div>

                <div className="p-6 min-h-[320px] flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    {activeTab === 'discover' && (
                      <motion.div
                        key="discover"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pb-2 border-b border-slate-100">
                          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                            Industry: AI & DevTools
                          </span>
                          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                            City: Bengaluru
                          </span>
                          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                            Stage: Seed / Series A
                          </span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {[
                            {
                              founder: 'Soham Ganatra',
                              company: 'Composio',
                              stack: 'TypeScript, Next.js, Docker',
                              score: '93%',
                            },
                            {
                              founder: 'Vivek Raghavan',
                              company: 'Sarvam AI',
                              stack: 'Python, PyTorch, Next.js',
                              score: '88%',
                            },
                            {
                              founder: 'Pranay Prateek',
                              company: 'SigNoz',
                              stack: 'Go, TypeScript, React',
                              score: '84%',
                            },
                          ].map((row, i) => (
                            <motion.div
                              key={row.company}
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.2, delay: i * 0.06 }}
                              className="py-3.5 flex items-center justify-between gap-4"
                            >
                              <div>
                                <p className="text-sm font-semibold text-slate-900">
                                  {row.founder}{' '}
                                  <span className="font-normal text-slate-500">
                                    @ {row.company}
                                  </span>
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">{row.stack}</p>
                              </div>
                              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                {row.score}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'compatibility' && (
                      <motion.div
                        key="compatibility"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-5"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              Soham Ganatra — Composio
                            </p>
                            <p className="text-xs text-slate-500">
                              6-factor weighted alignment score
                            </p>
                          </div>
                          <span className="text-2xl font-semibold text-emerald-600">93%</span>
                        </div>
                        <div className="space-y-3">
                          {[
                            { label: 'Skill Relevance (30%)', val: 95 },
                            { label: 'Industry Alignment (20%)', val: 100 },
                            { label: 'Role Alignment (20%)', val: 90 },
                            { label: 'Experience Relevance (15%)', val: 88 },
                            { label: 'Location / Remote (10%)', val: 100 },
                          ].map((bar, i) => (
                            <div key={bar.label} className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-600">{bar.label}</span>
                                <span className="font-medium text-slate-900">{bar.val}/100</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${bar.val}%` }}
                                  transition={{ duration: 0.45, delay: i * 0.05 }}
                                  className="h-full rounded-full bg-emerald-600"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'outreach' && (
                      <motion.div
                        key="outreach"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <span className="text-xs font-semibold text-slate-900">
                            Subject: Full-Stack Engineer — Composio&apos;s AI Agent Tooling
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                            <Sparkles className="h-3 w-3" />
                            104 words
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Hi Soham — I have been following Composio&apos;s work on managed tool-calling integrations for AI agents. Recently, I built an open-source agent sandbox in TypeScript, Next.js, and Docker, and would love to contribute in a Full-Stack Engineer role...
                        </p>
                        <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                          <p className="font-semibold text-slate-800">Verified Evidence Cited</p>
                          <p className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Shared stack: TypeScript, Next.js, Docker
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Human review & test-send required before outreach
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
