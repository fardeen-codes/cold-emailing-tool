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
      {/* 5. PROBLEM SECTION */}
      <section className="py-20 sm:py-28 border-t border-zinc-800/80 bg-[#0b0b0e]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <MotionReveal className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
              The Problem
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-50 leading-tight">
              Great talent shouldn’t have to wait for job listings.
            </h2>
          </MotionReveal>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x md:divide-zinc-800/80">
            {PROBLEMS.map((p, idx) => (
              <MotionReveal
                key={p.num}
                delay={idx * 0.07}
                className="md:px-8 first:md:pl-0 last:md:pr-0 space-y-3"
              >
                <span className="block font-mono text-xs font-semibold text-zinc-500">
                  {p.num}
                </span>
                <h3 className="text-lg font-semibold tracking-tight text-zinc-100">
                  {p.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{p.description}</p>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6 & 7. INTERACTIVE SOLUTION & PRODUCT SHOWCASE */}
      <section id="product" className="py-20 sm:py-28 border-t border-zinc-800/80 bg-[#09090b]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-14">
          <MotionReveal className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
              The Product
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-zinc-50 leading-tight">
              From your profile to a meaningful conversation.
            </h2>
            <p className="text-sm sm:text-base text-zinc-400">
              Meet the smarter way to build professional connections.
            </p>
          </MotionReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 divide-y divide-zinc-800/80 border-y border-zinc-800/80">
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
                      isActive ? 'bg-zinc-900/70' : 'hover:bg-zinc-900/35'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="showcase-active-bar"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute left-0 top-0 bottom-0 w-[2px] bg-amber-400"
                      />
                    )}
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-amber-400 mb-1.5">
                      <Icon className="h-3.5 w-3.5" />
                      <span>{cap.tag}</span>
                    </div>
                    <h3
                      className={`text-base font-semibold transition-colors ${
                        isActive ? 'text-zinc-50' : 'text-zinc-300'
                      }`}
                    >
                      {cap.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
                      {cap.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-zinc-800 bg-[#111114] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] overflow-hidden">
                <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/60 px-5 py-3">
                  <span className="text-xs font-medium text-zinc-300">
                    {activeTab === 'discover' && 'Indian Startup Directory'}
                    {activeTab === 'compatibility' && 'Transparent Match Breakdown'}
                    {activeTab === 'outreach' && 'Grounded Cold Email Composer'}
                  </span>
                  <span className="text-[11px] text-zinc-500">Live workflow</span>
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
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 pb-2 border-b border-zinc-800/80">
                          <span className="rounded-md bg-zinc-900 border border-zinc-800 px-2.5 py-1 font-medium text-zinc-300">
                            Industry: AI & DevTools
                          </span>
                          <span className="rounded-md bg-zinc-900 border border-zinc-800 px-2.5 py-1 font-medium text-zinc-300">
                            City: Bengaluru
                          </span>
                          <span className="rounded-md bg-zinc-900 border border-zinc-800 px-2.5 py-1 font-medium text-zinc-300">
                            Stage: Seed / Series A
                          </span>
                        </div>
                        <div className="divide-y divide-zinc-800/80">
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
                                <p className="text-sm font-semibold text-zinc-100">
                                  {row.founder}{' '}
                                  <span className="font-normal text-zinc-400">
                                    @ {row.company}
                                  </span>
                                </p>
                                <p className="text-xs text-zinc-500 mt-0.5">{row.stack}</p>
                              </div>
                              <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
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
                            <p className="text-sm font-semibold text-zinc-100">
                              Soham Ganatra — Composio
                            </p>
                            <p className="text-xs text-zinc-400">
                              6-factor weighted alignment score
                            </p>
                          </div>
                          <span className="text-2xl font-semibold text-amber-400">93%</span>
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
                                <span className="text-zinc-400">{bar.label}</span>
                                <span className="font-medium text-zinc-200">{bar.val}/100</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${bar.val}%` }}
                                  transition={{ duration: 0.45, delay: i * 0.05 }}
                                  className="h-full rounded-full bg-amber-400"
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
                        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                          <span className="text-xs font-semibold text-zinc-100">
                            Subject: Full-Stack Engineer — Composio&apos;s AI Agent Tooling
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-400/10 border border-emerald-400/30 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                            <Sparkles className="h-3 w-3" />
                            104 words
                          </span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          Hi Soham — I have been following Composio&apos;s work on managed tool-calling integrations for AI agents. Recently, I built an open-source agent sandbox in TypeScript, Next.js, and Docker, and would love to contribute in a Full-Stack Engineer role...
                        </p>
                        <div className="pt-2 border-t border-zinc-800/80 space-y-1.5 text-xs text-zinc-400">
                          <p className="font-semibold text-zinc-200">Verified Evidence Cited</p>
                          <p className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Shared stack: TypeScript, Next.js, Docker
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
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
