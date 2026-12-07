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
      <section className="relative overflow-hidden pt-14 pb-16 sm:pt-20 sm:pb-22">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(79,70,229,0.08),transparent)]"
        />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Editorial Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl text-center space-y-5"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              The Smarter Way to Reach Startup Founders
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.03em] text-slate-950 leading-[1.08] text-balance">
              Stop Applying Into the Void.{' '}
              <span className="text-indigo-600">Start Talking to Founders.</span>
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Discover India’s most promising startups, find founders who align with your skills, and create personalized outreach that helps you stand out — powered by AI.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/login?mode=signup"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 active:scale-[0.985] transition-all"
              >
                Find Your Next Opportunity
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 active:scale-[0.985] transition-all"
              >
                See How It Works
              </a>
            </div>

            <p className="text-xs font-medium text-slate-500 pt-1">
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
            <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.09)] overflow-hidden">
              {/* Window Chrome */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                </div>
                <div className="rounded-md border border-slate-200/80 bg-white px-3 py-0.5 text-[11px] text-slate-500">
                  founderconnect.ai / discover
                </div>
                <span className="text-[10px] font-medium text-slate-400">
                  Interactive preview
                </span>
              </div>

              {/* Stage 1: Analyzed Candidate Profile Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-[11px] font-medium text-white">
                    AS
                  </div>
                  <div className="text-xs">
                    <span className="font-semibold text-slate-900">Aarav Sharma</span>
                    <span className="text-slate-400 mx-1.5">•</span>
                    <span className="text-slate-600">Profile analyzed</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['TypeScript', 'Next.js', 'Python', 'Docker'].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-indigo-200/80 bg-indigo-50/80 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Main 2-Pane Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
                {/* Stage 2: Ranked Founder Discovery List */}
                <div className="lg:col-span-5 p-4 sm:p-5 space-y-3 bg-[#fcfcfd]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <Compass className="h-3.5 w-3.5 text-indigo-600" />
                      Ranked Founders
                    </div>
                    <span className="text-[11px] text-slate-400">Click to inspect</span>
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
                              ? 'border-indigo-300 bg-white shadow-[0_2px_8px_rgba(79,70,229,0.08)]'
                              : 'border-slate-200/80 bg-white/75 hover:border-slate-300 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                              <p className="text-xs text-slate-500">
                                {item.role} @{' '}
                                <span className="text-slate-700 font-medium">{item.startup}</span>
                              </p>
                            </div>
                            <span className="shrink-0 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                              {item.score}% match
                            </span>
                          </div>

                          {/* Animated Match Bar */}
                          <div className="mt-2.5 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.score}%` }}
                              transition={{ duration: 0.6, delay: idx * 0.1, ease: 'easeOut' }}
                              className={`h-full rounded-full ${
                                isActive ? 'bg-indigo-600' : 'bg-slate-300'
                              }`}
                            />
                          </div>

                          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                                {item.industry}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-slate-400" />
                                {item.location}
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">
                              {item.status}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stage 3 & 4: Animated Match Explanation + Personalized Email Preview */}
                <div className="lg:col-span-7 p-4 sm:p-5 bg-white">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFounder.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="space-y-4"
                    >
                      {/* Match Explanation Panel */}
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                            <UserCircle className="h-3.5 w-3.5 text-indigo-600" />
                            Why {activeFounder.name} ({activeFounder.startup}) matches
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {activeFounder.weights}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                          {activeFounder.reasons.map((r) => (
                            <div key={r} className="flex items-center gap-1.5">
                              <Check className="h-3 w-3 text-emerald-600 shrink-0" />
                              <span>{r}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Personalized Email Preview */}
                      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                            <Mail className="h-3.5 w-3.5 text-indigo-600" />
                            Personalized Draft
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                              Status: {activeFounder.status}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                              <Sparkles className="h-3 w-3" />
                              Grounded
                            </span>
                          </div>
                        </div>
                        <div className="text-xs text-slate-500">
                          <span className="font-medium text-slate-700">Subject:</span>{' '}
                          {activeFounder.subject}
                        </div>
                        <div className="text-xs text-slate-700 leading-relaxed space-y-2">
                          {activeFounder.emailLines.map((line, i) => (
                            <p
                              key={i}
                              className={
                                i === activeFounder.emailLines.length - 1
                                  ? 'text-slate-500'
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
          <div className="mt-12 pt-8 border-t border-slate-200/70 text-center space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
              Built for people who want to build things.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {AUDIENCE_LABELS.map((label) => (
                <span key={label} className="text-sm font-medium text-slate-600">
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
