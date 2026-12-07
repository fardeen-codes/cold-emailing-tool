'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Search, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const STATUS_OPTIONS = [
  'All',
  'Draft',
  'Ready to Send',
  'Test Sent',
  'Sent (manually confirmed)',
  'Replied',
  'Follow-up Due',
  'Archived',
];

interface DraftRow {
  id: string;
  founder_id: string;
  founder_name: string;
  founder_designation: string;
  startup_name: string;
  startup_industry: string;
  subject: string;
  body: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export function OutreachClient() {
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [q, setQ] = useState('');

  const loadDrafts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'All') params.set('status', statusFilter);
    if (q.trim()) params.set('q', q.trim());

    const res = await fetch(`/api/emails/drafts?${params.toString()}`);
    const data = await res.json();
    setDrafts(data.drafts || []);
    setLoading(false);
  }, [statusFilter, q]);

  useEffect(() => {
    loadDrafts();
  }, [loadDrafts]);

  const updateStatus = async (draftId: string, newStatus: string) => {
    await fetch(`/api/emails/drafts/${draftId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    setDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, status: newStatus } : d))
    );
  };

  const updateNotes = async (draftId: string, notes: string) => {
    await fetch(`/api/emails/drafts/${draftId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Email Outreach Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Track drafts, test sends, manual outreach confirmations, and follow-ups.
          </p>
        </div>
        <Link href="/discover">
          <Button size="sm">Find More Founders</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search by founder, startup, or subject..."
              className="pl-9"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {loading ? (
        <div className="h-64 rounded-xl bg-slate-200/60 animate-pulse" />
      ) : drafts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <Mail className="h-6 w-6 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-900">No outreach drafts found</p>
            <p className="text-xs text-slate-500">
              Open any founder profile to generate a personalized cold email draft.
            </p>
            <Link href="/discover">
              <Button size="sm">Discover Founders</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {drafts.map((d, idx) => (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.2) }}
            >
            <Card className="hover:border-slate-300 transition-colors">
              <CardContent className="p-4 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/founders/${d.founder_id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {d.founder_name}
                      </Link>
                      <span className="text-xs text-slate-500">
                        {d.founder_designation} @ {d.startup_name}
                      </span>
                      <Badge variant="outline">{d.startup_industry}</Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-800 truncate">
                      Subject: {d.subject}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Created: {d.created_at} • Updated: {d.updated_at}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <select
                      value={d.status}
                      onChange={(e) => updateStatus(d.id, e.target.value)}
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                      {STATUS_OPTIONS.filter((s) => s !== 'All').map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <Link href={`/founders/${d.founder_id}`}>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open & Edit
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Add outreach notes (e.g., sent via LinkedIn DM, follow-up on Friday)..."
                    defaultValue={d.notes}
                    onBlur={(e) => updateNotes(d.id, e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
              </CardContent>
            </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
