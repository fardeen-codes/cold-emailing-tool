'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Compass,
  Mail,
  MapPin,
  Sparkles,
  UserCircle,
} from 'lucide-react';

interface DemoFounder {
  id: string;
  name: string;
  role: string;
  startup: string;
  industry: string;
  location: string;
  score: number;
  weights: string;
  reasons: string[];
  subject: string;
  emailLines: string[];
  status: string;
}

const DEMO_FOUNDERS: DemoFounder[] = [
  {
    id: 'composio',
    name: 'Soham Ganatra',
    role: 'Co-founder & CEO',
    startup: 'Composio',
    industry: 'Developer Tools',
    location: 'Bengaluru',
    score: 93,
    weights: '30% Skills • 20% Industry • 20% Role',
    reasons: [
      'Shared stack: TypeScript, Next.js, Python, Docker',
      'Aligned with Developer Tools & AI Agent Tooling',
    ],
    subject: "Full-Stack Engineer — interested in Composio's work in AI Agent Tooling",
    emailLines: [
      'Hi Soham,',
      "I have been following Composio's work in Developer Tools (managed tool-calling integrations and sandboxes for AI agents).",
      "Recently, I built an open-source AI agent tool-calling sandbox using TypeScript, Next.js, and Docker. Given Composio's stack, I would love to contribute in a Full-Stack Engineer capacity.",
      'Could we connect for a brief 15-minute chat this week?',
    ],
    status: 'Test Sent',
  },
  {
    id: 'sarvam',
    name: 'Vivek Raghavan',
    role: 'Co-founder',
    startup: 'Sarvam AI',
    industry: 'AI',
    location: 'Bengaluru',
    score: 88,
    weights: '30% Skills • 20% Industry • 15% Exp',
    reasons: [
      'Shared stack: Python, TypeScript, Next.js',
      'Aligned with Sovereign AI & Voice Agents',
    ],
    subject: "AI & Full-Stack Engineer — interested in Sarvam AI's Indic AI platform",
    emailLines: [
      'Hi Vivek,',
      "I have been following Sarvam AI's work in building voice-first and Indic-language foundation models and enterprise agents.",
      'With hands-on experience in Python, TypeScript, and Next.js, I enjoy shipping full-stack AI workflows end-to-end and would love to contribute to your engineering team.',
      'Open to a quick 15-minute conversation this week?',
    ],
    status: 'Ready to Send',
  },
  {
    id: 'portkey',
    name: 'Rohit Agarwal',
    role: 'Co-founder & CEO',
    startup: 'Portkey',
    industry: 'AI',
    location: 'Bengaluru',
    score: 85,
    weights: '30% Skills • 20% Industry • 20% Role',
    reasons: [
      'Shared stack: TypeScript, React, Next.js, Python',
      'Aligned with LLM Gateway & AI Observability',
    ],
    subject: "Product Engineer — interested in Portkey's LLM Gateway & Observability",
    emailLines: [
      'Hi Rohit,',
      "I have been following Portkey's work on AI gateways, prompt management, and guardrails for production LLM apps.",
      "I build production TypeScript and Python systems and would love to help ship developer-facing features for Portkey's observability suite.",
      'Would you be open to a short chat this week?',
    ],
    status: 'Draft',
  },
];

const AUDIENCE_LABELS = [
  'Software Engineers',
  'AI Engineers',
  'Product Builders',
  'Early-Career Talent',
  'Startup Enthusiasts',
];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (userInteracted) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DEMO_FOUNDERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [userInteracted]);

  const activeFounder = DEMO_FOUNDERS[activeIndex];

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden pt-16 pb-16 sm:pt-24 sm:pb-22">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(245,158,11,0.10),transparent)]"
        />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Editorial Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl text-center space-y-5"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.03em] text-zinc-50 leading-[1.08] text-balance">
              Stop Applying Into the Void.{' '}
              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-emerald-300 bg-clip-text text-transparent">
                Start Talking to Founders.
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed">
              Discover India’s most promising startups, find founders who align with your skills, and create personalized outreach that helps you stand out — powered by AI.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/login?mode=signup"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-zinc-50 px-6 text-sm font-medium text-zinc-950 shadow-sm hover:bg-white active:scale-[0.985] transition-all"
              >
                Find Your Next Opportunity
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-6 text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white active:scale-[0.985] transition-all"
              >
                See How It Works
              </a>
            </div>

            <p className="text-xs font-medium text-zinc-500 pt-1">
              Built for ambitious builders, engineers, and future founders.
            </p>
          </motion.div>

          {/* Interactive Animated Product Demonstration */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 sm:mt-14"
          >
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-800 bg-[#111114] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] overflow-hidden">
              {/* Window Chrome */}
              <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/70 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-950/70 px-3 py-0.5 text-[11px] text-zinc-400">
                  founderconnect.ai / discover
                </div>
                <span className="text-[10px] font-medium text-zinc-500">
                  Interactive preview
                </span>
              </div>

              {/* Stage 1: Analyzed Candidate Profile Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 bg-[#111114] px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 border border-zinc-700 text-[11px] font-medium text-zinc-100">
                    AS
                  </div>
                  <div className="text-xs">
                    <span className="font-semibold text-zinc-100">Aarav Sharma</span>
                    <span className="text-zinc-600 mx-1.5">•</span>
                    <span className="text-zinc-400">Profile analyzed</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['TypeScript', 'Next.js', 'Python', 'Docker'].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Main 2-Pane Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800/80">
                {/* Stage 2: Ranked Founder Discovery List */}
                <div className="lg:col-span-5 p-4 sm:p-5 space-y-3 bg-[#0d0d10]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                      <Compass className="h-3.5 w-3.5 text-amber-400" />
                      Ranked Founders
                    </div>
                    <span className="text-[11px] text-zinc-500">Click to inspect</span>
                  </div>

                  <div className="space-y-2.5">
                    {DEMO_FOUNDERS.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setUserInteracted(true);
                            setActiveIndex(idx);
                          }}
                          className={`relative w-full text-left rounded-xl border p-3.5 transition-all duration-150 ${
                            isActive
                              ? 'border-amber-400/40 bg-zinc-900/90'
                              : 'border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-zinc-100">{item.name}</p>
                              <p className="text-xs text-zinc-400">
                                {item.role} @{' '}
                                <span className="text-zinc-200 font-medium">{item.startup}</span>
                              </p>
                            </div>
                            <span className="shrink-0 rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                              {item.score}% match
                            </span>
                          </div>

                          <div className="mt-2.5 h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.score}%` }}
                              transition={{ duration: 0.6, delay: idx * 0.1, ease: 'easeOut' }}
                              className={`h-full rounded-full ${
                                isActive ? 'bg-amber-400' : 'bg-zinc-600'
                              }`}
                            />
                          </div>

                          <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-300">
                                {item.industry}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-zinc-500" />
                                {item.location}
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-zinc-500">
                              {item.status}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stage 3 & 4: Animated Match Explanation + Personalized Email Preview */}
                <div className="lg:col-span-7 p-4 sm:p-5 bg-[#111114]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFounder.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="space-y-4"
                    >
                      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
                            <UserCircle className="h-3.5 w-3.5 text-amber-400" />
                            Why {activeFounder.name} ({activeFounder.startup}) matches
                          </span>
                          <span className="text-[11px] text-zinc-400">
                            {activeFounder.weights}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-zinc-300">
                          {activeFounder.reasons.map((r) => (
                            <div key={r} className="flex items-center gap-1.5">
                              <Check className="h-3 w-3 text-emerald-400 shrink-0" />
                              <span>{r}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-2.5">
                          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-100">
                            <Mail className="h-3.5 w-3.5 text-amber-400" />
                            Personalized Draft
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                              Status: {activeFounder.status}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-400/10 border border-emerald-400/30 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                              <Sparkles className="h-3 w-3" />
                              Grounded
                            </span>
                          </div>
                        </div>
                        <div className="text-xs text-zinc-400">
                          <span className="font-medium text-zinc-200">Subject:</span>{' '}
                          {activeFounder.subject}
                        </div>
                        <div className="text-xs text-zinc-300 leading-relaxed space-y-2">
                          {activeFounder.emailLines.map((line, i) => (
                            <p
                              key={i}
                              className={
                                i === activeFounder.emailLines.length - 1
                                  ? 'text-zinc-400'
                                  : ''
                              }
                            >
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Restrained Trust / Value Strip */}
          <div className="mt-12 pt-8 border-t border-zinc-800/70 text-center space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
              Built for people who want to build things.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {AUDIENCE_LABELS.map((label) => (
                <span key={label} className="text-sm font-medium text-zinc-400">
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
