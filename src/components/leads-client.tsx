'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ExternalLink, Sparkles, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { EnrichedFounder } from '@/lib/founder-service';

export function LeadsClient() {
  const [leads, setLeads] = useState<EnrichedFounder[]>([]);
  const [loading, setLoading] = useState(true);
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/leads')
      .then((r) => r.json())
      .then((d) => {
        const list: EnrichedFounder[] = d.leads || [];
        setLeads(list);
        const initialNotes: Record<string, string> = {};
        list.forEach((l) => {
          initialNotes[l.id] = l.saved_notes || '';
        });
        setNotesMap(initialNotes);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const saveNote = async (founderId: string) => {
    await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ founder_id: founderId, notes: notesMap[founderId] || '' }),
    });
    setSavedNotice('Note saved');
    setTimeout(() => setSavedNotice(null), 2000);
  };

  const removeLead = async (founderId: string) => {
    await fetch(`/api/leads?founder_id=${encodeURIComponent(founderId)}`, { method: 'DELETE' });
    setLeads((prev) => prev.filter((l) => l.id !== founderId));
  };

  if (loading) {
    return <div className="h-64 rounded-xl bg-slate-200/60 animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Saved Leads</h1>
          <p className="text-sm text-slate-500">
            Founders you bookmarked for personalized outreach.
          </p>
        </div>
        {savedNotice && <Badge variant="success">{savedNotice}</Badge>}
      </div>

      {leads.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <Bookmark className="h-6 w-6 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-900">No saved leads yet</p>
            <p className="text-xs text-slate-500">
              Browse Discover Founders and save high-compatibility founders to track them here.
            </p>
            <Link href="/discover">
              <Button size="sm">Discover Founders</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {leads.map((f) => (
            <Card key={f.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/founders/${f.id}`}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {f.name}
                      </Link>
                      <span className="text-xs text-slate-500">
                        {f.designation} @ {f.startup.name}
                      </span>
                      <Badge variant="default">{f.match.total_score}% match</Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {f.startup.industry} • {f.startup.headquarters}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a href={f.startup.website} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-3.5 w-3.5" />
                        Website
                      </Button>
                    </a>
                    <Link href={`/founders/${f.id}`}>
                      <Button size="sm">
                        <Sparkles className="h-3.5 w-3.5" />
                        Draft Email
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeLead(f.id)}
                      title="Remove lead"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-rose-600" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Add personal notes (e.g., mutual interest, role link)..."
                    value={notesMap[f.id] || ''}
                    onChange={(e) =>
                      setNotesMap((prev) => ({ ...prev, [f.id]: e.target.value }))
                    }
                  />
                  <Button variant="outline" size="sm" onClick={() => saveNote(f.id)}>
                    Save Note
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
