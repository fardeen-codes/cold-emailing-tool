'use client';

import React, { useEffect, useState } from 'react';
import { Database, Plus, Upload, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface SettingsClientProps {
  dbMode: 'supabase' | 'sqlite';
  ollamaUrl: string;
  ollamaModel: string;
  groqConfigured: boolean;
  groqModel: string;
  smtpConfigured: boolean;
  userEmail: string;
}

export function SettingsClient({
  dbMode,
  ollamaUrl,
  ollamaModel,
  groqConfigured,
  groqModel,
  smtpConfigured,
  userEmail,
}: SettingsClientProps) {
  const [startupsCount, setStartupsCount] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Add single startup form
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [industry, setIndustry] = useState('AI');
  const [headquarters, setHeadquarters] = useState('Bengaluru');
  const [stage, setStage] = useState('Seed');
  const [stageVerified, setStageVerified] = useState(false);
  const [founderName, setFounderName] = useState('');
  const [founderDesignation, setFounderDesignation] = useState('Co-founder & CEO');
  const [founderLinkedin, setFounderLinkedin] = useState('');
  const [techStack, setTechStack] = useState('TypeScript, Next.js, Python');

  useEffect(() => {
    fetch('/api/startups')
      .then((r) => r.json())
      .then((d) => setStartupsCount((d.startups || []).length))
      .catch(() => {});
  }, []);

  const handleAddStartup = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/startups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        website,
        description,
        industry,
        headquarters,
        stage,
        stage_verified: stageVerified,
        founder_name: founderName,
        founder_designation: founderDesignation,
        founder_linkedin: founderLinkedin,
        tech_stack: techStack.split(',').map((s) => s.trim()).filter(Boolean),
        data_source: 'Admin manual entry',
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg(`Added "${name}" and founder "${founderName}" to the database.`);
      setStartupsCount((c) => c + 1);
      setName('');
      setWebsite('');
      setDescription('');
      setFounderName('');
      setFounderLinkedin('');
    } else {
      setStatusMsg(data.error || 'Failed to add startup');
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) {
      setStatusMsg('CSV must have a header row and at least one data row.');
      return;
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const records = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const row: Record<string, unknown> = {};
      headers.forEach((h, i) => {
        row[h] = cols[i] || '';
      });
      return {
        name: String(row.name || ''),
        website: String(row.website || ''),
        description: String(row.description || ''),
        industry: String(row.industry || 'SaaS'),
        headquarters: String(row.headquarters || 'Bengaluru'),
        stage: String(row.stage || 'Unknown'),
        stage_verified: row.stage_verified === 'true',
        tech_stack: String(row.tech_stack || '').split('|').map((s) => s.trim()).filter(Boolean),
        target_roles: String(row.target_roles || '').split('|').map((s) => s.trim()).filter(Boolean),
        founder_name: String(row.founder_name || ''),
        founder_designation: String(row.founder_designation || 'Founder'),
        founder_linkedin: String(row.founder_linkedin || ''),
        data_source: String(row.data_source || 'CSV import'),
      };
    });

    const res = await fetch('/api/startups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg(`Imported ${data.inserted} new startups from CSV.`);
      setStartupsCount((c) => c + (data.inserted || 0));
    } else {
      setStatusMsg(data.error || 'CSV import failed');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Settings & Startup Database Admin
        </h1>
        <p className="text-sm text-slate-500">
          Inspect active free/open-source runtime backends and manage the Indian startup directory.
        </p>
      </div>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle>Runtime Configuration</CardTitle>
          <CardDescription>Zero paid API keys required</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg border border-slate-200 p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">Database Backend</span>
              <Badge variant="success">
                {dbMode === 'supabase' ? 'Supabase PostgreSQL' : 'Local SQLite (sql.js)'}
              </Badge>
            </div>
            <p className="text-slate-500">
              {startupsCount} verified Indian startups loaded.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">AI Email Inference</span>
              <Badge variant="default">
                {groqConfigured ? 'Groq + Fallbacks' : 'Ollama + Deterministic'}
              </Badge>
            </div>
            <p className="text-slate-500">
              {groqConfigured
                ? `Active: Groq (${groqModel}) → Ollama → Deterministic`
                : `Endpoint: ${ollamaUrl} (${ollamaModel})`}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">Test Email Transport</span>
              <Badge variant={smtpConfigured ? 'success' : 'secondary'}>
                {smtpConfigured ? 'Configured SMTP' : 'Ethereal / Local MIME Preview'}
              </Badge>
            </div>
            <p className="text-slate-500">
              Safety lock: Test sends deliver only to {userEmail}.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">CV Parser</span>
              <Badge variant="secondary">PyMuPDF / pdftotext + pdf-parse</Badge>
            </div>
            <p className="text-slate-500">
              Extracts structured facts locally without sending resumes to paid APIs.
            </p>
          </div>
        </CardContent>
      </Card>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* CSV Import */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-4 w-4 text-indigo-600" />
            Bulk Import Startups (CSV)
          </CardTitle>
          <CardDescription>
            Columns: name, website, description, industry, headquarters, stage, stage_verified, tech_stack (pipe-separated), founder_name, founder_designation, founder_linkedin, data_source
          </CardDescription>
        </CardHeader>
        <CardContent>
          <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
            <Upload className="h-4 w-4" />
            Upload CSV File
            <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
          </label>
        </CardContent>
      </Card>

      {/* Add Single Startup */}
      <Card>
        <CardHeader>
          <CardTitle>Add & Verify Startup Record</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddStartup} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Startup Name</label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Website URL</label>
              <Input
                type="url"
                required
                placeholder="https://example.in"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Description</label>
              <Textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Industry</label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="AI">AI</option>
                <option value="Developer Tools">Developer Tools</option>
                <option value="SaaS">SaaS</option>
                <option value="Fintech">Fintech</option>
                <option value="B2B Tech">B2B Tech</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Headquarters</label>
              <Input
                required
                value={headquarters}
                onChange={(e) => setHeadquarters(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Stage</label>
              <Input value={stage} onChange={(e) => setStage(e.target.value)} />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                type="checkbox"
                checked={stageVerified}
                onChange={(e) => setStageVerified(e.target.checked)}
                id="stage-ver"
              />
              <label htmlFor="stage-ver" className="text-xs text-slate-700">
                Funding stage is publicly verified
              </label>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Founder Name</label>
              <Input
                required
                value={founderName}
                onChange={(e) => setFounderName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Founder Designation</label>
              <Input
                value={founderDesignation}
                onChange={(e) => setFounderDesignation(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Founder LinkedIn URL</label>
              <Input
                value={founderLinkedin}
                onChange={(e) => setFounderLinkedin(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Tech Stack (comma-separated)</label>
              <Input value={techStack} onChange={(e) => setTechStack(e.target.value)} />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                Add Startup & Founder
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
