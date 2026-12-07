'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  ExternalLink,
  Info,
  MapPin,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { EnrichedFounder } from '@/lib/founder-service';

const INDUSTRIES = ['All', 'AI', 'Developer Tools', 'SaaS', 'Fintech', 'B2B Tech'];
const STAGES = ['All', 'Pre-seed', 'Seed', 'Series A', 'Series B+'];
const LOCATIONS = ['All', 'Bengaluru', 'Mumbai', 'New Delhi', 'Gurugram', 'Hyderabad', 'Chennai', 'Noida'];

export function DiscoverClient() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [founders, setFounders] = useState<EnrichedFounder[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(initialQ);
  const [industry, setIndustry] = useState('All');
  const [stage, setStage] = useState('All');
  const [location, setLocation] = useState('All');
  const [expandedBreakdown, setExpandedBreakdown] = useState<string | null>(null);

  const loadFounders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (industry !== 'All') params.set('industry', industry);
    if (stage !== 'All') params.set('stage', stage);
    if (location !== 'All') params.set('location', location);

    const res = await fetch(`/api/founders?${params.toString()}`);
    const data = await res.json();
    setFounders(data.founders || []);
    setLoading(false);
  }, [q, industry, stage, location]);

  useEffect(() => {
    loadFounders();
  }, [loadFounders]);

  const toggleSave = async (f: EnrichedFounder) => {
    if (f.is_saved) {
      await fetch(`/api/leads?founder_id=${encodeURIComponent(f.id)}`, { method: 'DELETE' });
    } else {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ founder_id: f.id }),
      });
    }
    setFounders((prev) =>
      prev.map((item) => (item.id === f.id ? { ...item, is_saved: !f.is_saved } : item))
    );
  };

  const dismissFounder = async (id: string) => {
    await fetch(`/api/founders/${id}/dismiss`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dismissed: true }),
    });
    setFounders((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Discover Founders
          </h1>
          <p className="text-sm text-slate-500">
            Ranked by profile alignment (not hiring probability).
          </p>
        </div>
        <div className="text-xs text-slate-500">
          <span className="font-semibold text-slate-900">{founders.length}</span> founders
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search founder, startup, or stack..."
                className="pl-9"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  Industry: {ind}
                </option>
              ))}
            </select>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  Stage: {st}
                </option>
              ))}
            </select>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  Location: {loc}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-slate-200/60 animate-pulse" />
          ))}
        </div>
      ) : founders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900">No matching founders found</p>
            <p className="text-xs text-slate-500">
              Try clearing filters or updating your candidate profile.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {founders.map((f, idx) => {
              const showBreakdown = expandedBreakdown === f.id;
              return (
                <motion.div
                  key={f.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{
                    duration: 0.22,
                    delay: Math.min(idx * 0.03, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Card className="hover:border-slate-300 hover:shadow-[0_4px_12px_-4px_rgba(15,23,42,0.06)] transition-all">
                    <CardContent className="p-4 sm:p-5 space-y-3.5">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/founders/${f.id}`}
                              className="text-base font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
                            >
                              {f.name}
                            </Link>
                            <span className="text-xs font-medium text-slate-500">
                              {f.designation} @{' '}
                              <span className="text-slate-800">{f.startup.name}</span>
                            </span>
                            <Badge variant="default">{f.match.total_score}% match</Badge>
                            <Badge variant="outline">{f.startup.industry}</Badge>
                            <Badge variant="secondary">
                              {f.startup.stage_verified ? f.startup.stage : 'Stage unverified'}
                            </Badge>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                            {f.startup.description}
                          </p>

                          <div className="flex items-center gap-4 pt-0.5 text-xs text-slate-500 flex-wrap">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {f.startup.headquarters}
                            </span>
                            {f.linkedin_url && (
                              <a
                                href={f.linkedin_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600 transition-colors"
                              >
                                <Briefcase className="h-3.5 w-3.5" />
                                LinkedIn
                              </a>
                            )}
                            <a
                              href={f.startup.website}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600 transition-colors"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Website
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setExpandedBreakdown(showBreakdown ? null : f.id)
                            }
                          >
                            <Info className="h-3.5 w-3.5" />
                            Score Math
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleSave(f)}
                          >
                            {f.is_saved ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5 text-indigo-600" />
                                Saved
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5" />
                                Save
                              </>
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => dismissFounder(f.id)}
                            title="Dismiss recommendation"
                          >
                            <XCircle className="h-3.5 w-3.5 text-slate-400 hover:text-rose-500 transition-colors" />
                          </Button>
                          <Link href={`/founders/${f.id}`}>
                            <Button size="sm">
                              <Sparkles className="h-3.5 w-3.5" />
                              Profile & Email
                            </Button>
                          </Link>
                        </div>
                      </div>

                      {/* 3 specific reasons */}
                      <div className="rounded-lg bg-slate-50/80 border border-slate-100 px-3.5 py-2.5 space-y-1">
                        {f.match.reasons.map((reason, rIdx) => (
                          <div key={rIdx} className="text-xs text-slate-700 flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 rounded-full bg-indigo-500 shrink-0" />
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>

                      {/* Transparent weighted breakdown */}
                      <AnimatePresence>
                        {showBreakdown && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden"
                          >
                            <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                              <div>
                                <p className="text-[11px] text-slate-500">Skills (30%)</p>
                                <p className="font-semibold text-slate-900">{f.match.skill_score}/100</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-slate-500">Industry (20%)</p>
                                <p className="font-semibold text-slate-900">{f.match.industry_score}/100</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-slate-500">Role (20%)</p>
                                <p className="font-semibold text-slate-900">{f.match.role_score}/100</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-slate-500">Experience (15%)</p>
                                <p className="font-semibold text-slate-900">{f.match.experience_score}/100</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-slate-500">Location (10%)</p>
                                <p className="font-semibold text-slate-900">{f.match.location_score}/100</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-slate-500">Stage (5%)</p>
                                <p className="font-semibold text-slate-900">{f.match.stage_score}/100</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
