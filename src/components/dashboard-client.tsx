'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Building2,
  Compass,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AnimatedNumber } from '@/components/ui/motion';
import type { EnrichedFounder } from '@/lib/founder-service';

interface DashboardData {
  metrics: {
    total_startups: number;
    total_founders: number;
    matched_founders: number;
    saved_leads: number;
    draft_emails: number;
    test_emails_sent: number;
    manual_outreach: number;
  };
  onboarding_completed: boolean;
  top_founders: EnrichedFounder[];
  recent_startups: Array<{
    id: string;
    name: string;
    industry: string;
    headquarters: string;
    stage: string;
    stage_verified: number;
    last_verified_date: string;
  }>;
  recent_activities: Array<{
    id: string;
    action_type: string;
    description: string;
    created_at: string;
  }>;
}

export function DashboardClient() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-lg bg-slate-200/70 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200/60 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-slate-200/50 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-slate-500">
          Unable to load dashboard metrics. Please refresh.
        </CardContent>
      </Card>
    );
  }

  const { metrics } = data;
  const kpiCards = [
    {
      label: 'Startup Directory',
      value: metrics.total_startups,
      sub: `${metrics.total_founders} curated founders`,
      icon: Building2,
    },
    {
      label: 'Strong Matches (60%+)',
      value: metrics.matched_founders,
      sub: 'Ranked by weighted profile fit',
      icon: UserCheck,
    },
    {
      label: 'Saved Leads',
      value: metrics.saved_leads,
      sub: `${metrics.draft_emails} active drafts`,
      icon: Bookmark,
    },
    {
      label: 'Outreach Sent',
      value: metrics.test_emails_sent + metrics.manual_outreach,
      sub: `${metrics.test_emails_sent} test • ${metrics.manual_outreach} manual`,
      icon: Send,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Overview</h1>
          <p className="text-sm text-slate-500">
            Your Indian startup discovery and outreach pipeline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/profile">
            <Button variant="outline" size="sm">
              Update Profile
            </Button>
          </Link>
          <Link href="/discover">
            <Button size="sm">
              <Compass className="h-4 w-4" />
              Discover Founders
            </Button>
          </Link>
        </div>
      </div>

      {!data.onboarding_completed && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Complete your candidate profile to unlock personalized founder rankings
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Upload your PDF resume or enter your skills, target roles, and preferred Indian cities.
              </p>
            </div>
          </div>
          <Link href="/profile">
            <Button size="sm">
              Complete Onboarding
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Clean 4-column KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
            >
              <Card className="p-4 hover:border-slate-300/90 transition-colors">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-medium text-slate-500">{m.label}</span>
                  <Icon className="h-4 w-4 text-slate-400" />
                </div>
                <div className="text-2xl font-semibold tracking-tight text-slate-950">
                  <AnimatedNumber value={m.value} />
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{m.sub}</div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Recommended Founders */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top Recommended Founders</CardTitle>
              <CardDescription>
                Ranked by transparent weighted compatibility
              </CardDescription>
            </div>
            <Link href="/discover" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.top_founders.map((f, idx) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 hover:border-slate-300 hover:bg-slate-50/40 transition-all"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/founders/${f.id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
                    >
                      {f.name}
                    </Link>
                    <span className="text-xs text-slate-500">
                      {f.designation} @ {f.startup.name}
                    </span>
                    <Badge variant="default">{f.match.total_score}% match</Badge>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">
                    {f.match.reasons[0]}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{f.startup.industry}</span>
                    <span>•</span>
                    <span>{f.startup.headquarters}</span>
                  </div>
                </div>
                <Link href={`/founders/${f.id}`} className="shrink-0">
                  <Button variant="outline" size="sm">
                    Open Profile
                  </Button>
                </Link>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Right Column: Recent Activity + Recently Verified Startups */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Link href="/activity" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                History
              </Link>
            </CardHeader>
            <CardContent>
              {data.recent_activities.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No outreach activity yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {data.recent_activities.slice(0, 5).map((act) => (
                    <li key={act.id} className="text-xs border-l-2 border-indigo-200 pl-3 py-0.5">
                      <p className="text-slate-700">{act.description}</p>
                      <span className="text-[10px] text-slate-400">{act.created_at}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recently Verified Startups</CardTitle>
              <CardDescription>Curated Indian startup directory</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.recent_startups.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-slate-900">{s.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {s.industry} • {s.headquarters}
                    </p>
                  </div>
                  <Badge variant="outline">
                    {s.stage_verified ? s.stage : 'Unverified'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
