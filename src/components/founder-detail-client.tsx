'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  Mail,
  RefreshCw,
  Save,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { EnrichedFounder } from '@/lib/founder-service';

interface DraftRecord {
  id: string;
  subject: string;
  body: string;
  personalization_explanation: string;
  evidence: string[];
  generation_mode: 'groq' | 'ollama' | 'deterministic';
  status: string;
  test_sent_to?: string;
  test_sent_at?: string;
}

export function FounderDetailClient({
  founderId,
  userEmail,
}: {
  founderId: string;
  userEmail: string;
}) {
  const [founder, setFounder] = useState<EnrichedFounder | null>(null);
  const [draft, setDraft] = useState<DraftRecord | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{
    mode: string;
    recipient: string;
    previewUrl?: string;
    mimePreview?: string;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/founders/${founderId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.founder) setFounder(d.founder);
        if (Array.isArray(d.drafts) && d.drafts.length > 0) {
          const latest = d.drafts[0];
          setDraft(latest);
          setSubject(latest.subject);
          setBody(latest.body);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [founderId]);

  const handleGenerate = async () => {
    setGenerating(true);
    setFeedback(null);
    setTestResult(null);
    try {
      const res = await fetch('/api/emails/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ founder_id: founderId }),
      });
      const data = await res.json();
      if (res.ok && data.draft) {
        setDraft(data.draft);
        setSubject(data.draft.subject);
        setBody(data.draft.body);
        setFeedback(`Generated personalized draft (${data.draft.generation_mode} mode).`);
      } else {
        setFeedback(data.error || 'Failed to generate email');
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async (newStatus?: string) => {
    if (!draft) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/emails/drafts/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          body,
          ...(newStatus ? { status: newStatus } : {}),
        }),
      });
      const data = await res.json();
      if (res.ok && data.draft) {
        setDraft(data.draft);
        setFeedback(
          newStatus ? `Updated status to "${newStatus}".` : 'Draft changes saved.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestSend = async () => {
    if (!draft) return;
    setSendingTest(true);
    setFeedback(null);
    setTestResult(null);
    try {
      // Save latest edits first
      await fetch(`/api/emails/drafts/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, body }),
      });

      const res = await fetch('/api/emails/test-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft_id: draft.id }),
      });
      const data = await res.json();
      if (res.ok && data.result) {
        setTestResult(data.result);
        setDraft((prev) => (prev ? { ...prev, status: 'Test Sent' } : prev));
        setFeedback(`Test email processed for ${data.result.recipient} (${data.result.mode}).`);
      } else {
        setFeedback(data.error || 'Test send failed');
      }
    } finally {
      setSendingTest(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSaveLead = async () => {
    if (!founder) return;
    if (founder.is_saved) {
      await fetch(`/api/leads?founder_id=${encodeURIComponent(founder.id)}`, {
        method: 'DELETE',
      });
    } else {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ founder_id: founder.id }),
      });
    }
    setFounder({ ...founder, is_saved: !founder.is_saved });
  };

  if (loading) {
    return <div className="h-80 rounded-xl bg-slate-200/60 animate-pulse" />;
  }

  if (!founder) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-sm text-slate-600">Founder not found.</p>
          <Link href="/discover" className="text-xs text-indigo-600 hover:underline mt-2 inline-block">
            Back to Discover
          </Link>
        </CardContent>
      </Card>
    );
  }

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Discover Founders
        </Link>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={toggleSaveLead}>
            {founder.is_saved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5 text-indigo-600" />
                Saved Lead
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" />
                Save Founder
              </>
            )}
          </Button>
          {founder.linkedin_url && (
            <a href={founder.linkedin_url} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">
                <Briefcase className="h-3.5 w-3.5" />
                Visit LinkedIn
              </Button>
            </a>
          )}
          <a href={founder.startup.website} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-3.5 w-3.5" />
              Visit Website
            </Button>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column: Founder & Startup Profile */}
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">{founder.name}</CardTitle>
                <Badge variant="default">{founder.match.total_score}% match</Badge>
              </div>
              <CardDescription>
                {founder.designation} @ {founder.startup.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-slate-600">
              <p className="leading-relaxed text-slate-700">{founder.bio || 'Public founder bio not listed.'}</p>

              {founder.education && (
                <div>
                  <span className="font-semibold text-slate-900 block mb-0.5">Education</span>
                  <span>{founder.education}</span>
                </div>
              )}

              {founder.past_companies.length > 0 && (
                <div>
                  <span className="font-semibold text-slate-900 block mb-1">Past Companies</span>
                  <div className="flex flex-wrap gap-1.5">
                    {founder.past_companies.map((c) => (
                      <Badge key={c} variant="secondary">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {founder.focus_areas.length > 0 && (
                <div>
                  <span className="font-semibold text-slate-900 block mb-1">Focus Areas</span>
                  <div className="flex flex-wrap gap-1.5">
                    {founder.focus_areas.map((fa) => (
                      <Badge key={fa} variant="outline">
                        {fa}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Startup Overview: {founder.startup.name}</CardTitle>
              <CardDescription>
                {founder.startup.industry} • {founder.startup.headquarters} •{' '}
                {founder.startup.stage_verified ? founder.startup.stage : 'Stage unverified'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600">
              <p className="leading-relaxed text-slate-700">{founder.startup.description}</p>

              <div>
                <span className="font-semibold text-slate-900 block mb-1">Tech Stack</span>
                <div className="flex flex-wrap gap-1.5">
                  {founder.startup.tech_stack.map((t) => (
                    <Badge key={t} variant="secondary">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-semibold text-slate-900 block mb-1">Contact & Verification</span>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Email Status</span>
                    <Badge
                      variant={
                        founder.email_info.verification_status === 'publicly_listed'
                          ? 'success'
                          : 'outline'
                      }
                    >
                      {founder.email_info.verification_status === 'publicly_listed'
                        ? 'Publicly Listed'
                        : 'Not Publicly Listed'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {founder.email_info.email
                      ? founder.email_info.email
                      : 'No personal founder email is publicly listed. We never fabricate email addresses.'}
                  </p>
                </div>
              </div>

              <div className="pt-1 text-[11px] text-slate-400">
                Source: {founder.startup.data_source} (Verified {founder.startup.last_verified_date})
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Compatibility Analysis</CardTitle>
              <CardDescription>Transparent weighted breakdown</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <ul className="space-y-1.5">
                {founder.match.reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-700">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-400">Skills 30%</span>
                  <p className="font-semibold text-slate-900">{founder.match.skill_score}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Industry 20%</span>
                  <p className="font-semibold text-slate-900">{founder.match.industry_score}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Role 20%</span>
                  <p className="font-semibold text-slate-900">{founder.match.role_score}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Exp 15%</span>
                  <p className="font-semibold text-slate-900">{founder.match.experience_score}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Location 10%</span>
                  <p className="font-semibold text-slate-900">{founder.match.location_score}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Stage 5%</span>
                  <p className="font-semibold text-slate-900">{founder.match.stage_score}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Personalized Cold Email Generator */}
        <div className="lg:col-span-3 space-y-5">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Mail className="h-4 w-4 text-indigo-600" />
                  AI Personalized Cold Email
                </CardTitle>
                <CardDescription>
                  Grounded strictly in your saved profile and {founder.name}&apos;s verified background.
                </CardDescription>
              </div>
              <Button onClick={handleGenerate} disabled={generating} size="sm">
                {draft ? (
                  <>
                    <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
                    {generating ? 'Regenerating...' : 'Regenerate'}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    {generating ? 'Generating...' : 'Generate Email'}
                  </>
                )}
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              {feedback && (
                <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900">
                  {feedback}
                </div>
              )}

              {generating ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-indigo-200 bg-indigo-50/50 py-12 px-6 text-center space-y-3"
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 animate-pulse">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    Drafting personalized email for {founder.name}...
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Ground-checking your skills, projects, and {founder.startup.name}&apos;s focus areas.
                  </p>
                </motion.div>
              ) : !draft ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-12 px-6 text-center space-y-3">
                  <Sparkles className="h-6 w-6 text-indigo-500 mx-auto" />
                  <p className="text-sm font-medium text-slate-900">
                    No email draft for {founder.name} yet
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Click &ldquo;Generate Email&rdquo; to craft an 80–130 word personalized cold email using your real skills and {founder.startup.name}&apos;s focus.
                  </p>
                  <Button onClick={handleGenerate} disabled={generating}>
                    <Sparkles className="h-4 w-4" />
                    {generating ? 'Generating...' : 'Generate Personalized Email'}
                  </Button>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={draft.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Status: {draft.status}</Badge>
                      <Badge variant="secondary">Engine: {draft.generation_mode}</Badge>
                    </div>
                    <span
                      className={`font-medium ${
                        wordCount >= 80 && wordCount <= 135
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {wordCount} words (target: 80–130)
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700">Subject Line</label>
                    <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700">Email Body</label>
                    <Textarea
                      rows={10}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      className="font-sans leading-relaxed"
                    />
                  </div>

                  {/* Grounded Evidence */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-slate-900">
                      Personalization Explanation & Evidence
                    </p>
                    <p className="text-xs text-slate-600">
                      {draft.personalization_explanation}
                    </p>
                    {draft.evidence?.length > 0 && (
                      <ul className="space-y-1 pt-1">
                        {draft.evidence.map((ev, i) => (
                          <li key={i} className="text-[11px] text-slate-600 flex items-center gap-1.5">
                            <Check className="h-3 w-3 text-emerald-600 shrink-0" />
                            <span>{ev}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSaveDraft()}
                      disabled={saving}
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Draft
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSaveDraft('Sent (manually confirmed)')}
                      disabled={saving}
                    >
                      Mark Sent Manually
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleTestSend}
                      disabled={sendingTest}
                    >
                      <Send className="h-3.5 w-3.5" />
                      {sendingTest ? 'Sending Test...' : `Send Test to ${userEmail}`}
                    </Button>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] text-amber-900">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>
                      Assignment safety: Test emails only send to your own email address ({userEmail}). Real founders are never emailed automatically.
                    </span>
                  </div>

                  {testResult && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 space-y-2 text-xs text-emerald-900">
                      <p className="font-semibold">
                        Test Email Processed ({testResult.mode}) → {testResult.recipient}
                      </p>
                      {testResult.previewUrl && (
                        <a
                          href={testResult.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-indigo-700 underline"
                        >
                          Open Ethereal Email Preview
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {testResult.mimePreview && (
                        <pre className="max-h-48 overflow-auto rounded bg-slate-900 p-2.5 text-[11px] text-slate-100 font-mono">
                          {testResult.mimePreview}
                        </pre>
                      )}
                    </div>
                  )}
                  </motion.div>
                </AnimatePresence>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
