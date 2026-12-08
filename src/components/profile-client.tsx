'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  FileText,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

const INDUSTRY_OPTIONS = ['AI', 'Developer Tools', 'SaaS', 'Fintech', 'B2B Tech'];
const STAGE_OPTIONS = ['Pre-seed', 'Seed', 'Series A', 'Series B+'];
const CITY_OPTIONS = [
  'Bengaluru',
  'Mumbai',
  'New Delhi',
  'Gurugram',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Noida',
  'Remote',
];
const ROLE_SUGGESTIONS = [
  'Full-Stack Engineer',
  'Founding Engineer',
  'AI Engineer',
  'Backend Engineer',
  'Frontend Engineer',
  'MLOps Engineer',
  'Product Engineer',
  'Product Manager',
];
const QUICK_SKILLS = [
  'TypeScript',
  'React',
  'Next.js',
  'Python',
  'Node.js',
  'PostgreSQL',
  'Go',
  'Docker',
  'LLMs',
  'PyTorch',
];

type ProfileStep = 0 | 1 | 2;

export function ProfileClient() {
  const router = useRouter();
  const [step, setStep] = useState<ProfileStep>(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [parsedPreviewInfo, setParsedPreviewInfo] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [education, setEducation] = useState('');
  const [degree, setDegree] = useState('');
  const [university, setUniversity] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [yearsExperience, setYearsExperience] = useState(0);
  const [personalIntro, setPersonalIntro] = useState('');
  const [rawResumeText, setRawResumeText] = useState('');
  const [resumeFilename, setResumeFilename] = useState('');

  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [previousCompanies, setPreviousCompanies] = useState<string[]>([]);
  const [companyInput, setCompanyInput] = useState('');
  const [projects, setProjects] = useState<string[]>([]);
  const [projectInput, setProjectInput] = useState('');
  const [achievements, setAchievements] = useState<string[]>([]);
  const [achievementInput, setAchievementInput] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState('');

  const [preferredRoles, setPreferredRoles] = useState<string[]>([]);
  const [preferredIndustries, setPreferredIndustries] = useState<string[]>([]);
  const [preferredStages, setPreferredStages] = useState<string[]>([]);
  const [preferredLocations, setPreferredLocations] = useState<string[]>([]);
  const [openToRemote, setOpenToRemote] = useState(true);

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setFullName(d.user.full_name || '');
        if (d.profile) {
          setHeadline(d.profile.headline || '');
          setEducation(d.profile.education || '');
          setDegree(d.profile.degree || '');
          setUniversity(d.profile.university || '');
          setGraduationYear(d.profile.graduation_year || '');
          setYearsExperience(d.profile.years_experience || 0);
          setPersonalIntro(d.profile.personal_intro || '');
          setRawResumeText(d.profile.raw_resume_text || '');
          setResumeFilename(d.profile.resume_filename || '');
          setPreviousCompanies(d.profile.previous_companies || []);
          setProjects(d.profile.projects || []);
          setAchievements(d.profile.achievements || []);
          setInterests(d.profile.interests || []);
          setPreferredRoles(d.profile.preferred_roles || []);
          setPreferredIndustries(d.profile.preferred_industries || []);
          setPreferredStages(d.profile.preferred_stages || []);
          setPreferredLocations(d.profile.preferred_locations || []);
          setOpenToRemote(d.profile.open_to_remote ?? true);
        }
        if (Array.isArray(d.skills)) setSkills(d.skills);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    setMessage(null);
    setStepError(null);
    setParsedPreviewInfo(null);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/profile/parse-cv', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to parse CV' });
        setParsing(false);
        return;
      }

      const p = data.parsed;
      setResumeFilename(data.filename);
      setRawResumeText(p.rawText || '');
      if (p.headline) setHeadline(p.headline);
      if (p.education) setEducation(p.education);
      if (p.degree) setDegree(p.degree);
      if (p.university) setUniversity(p.university);
      if (p.graduationYear) setGraduationYear(p.graduationYear);
      if (typeof p.yearsExperience === 'number') setYearsExperience(p.yearsExperience);
      if (p.personalIntro) setPersonalIntro(p.personalIntro);
      if (Array.isArray(p.skills) && p.skills.length > 0) {
        setSkills((prev) => Array.from(new Set([...prev, ...p.skills])));
      }
      if (Array.isArray(p.previousCompanies) && p.previousCompanies.length > 0) {
        setPreviousCompanies((prev) => Array.from(new Set([...prev, ...p.previousCompanies])));
      }
      if (Array.isArray(p.projects) && p.projects.length > 0) {
        setProjects(p.projects);
      }
      if (Array.isArray(p.achievements) && p.achievements.length > 0) {
        setAchievements(p.achievements);
      }
      if (Array.isArray(p.interests) && p.interests.length > 0) {
        setInterests(p.interests);
      }

      setParsedPreviewInfo(
        `Extracted ${p.skills?.length || 0} skills from "${data.filename}" (${p.parserMethod}). Review each step below.`
      );
    } catch {
      setMessage({ type: 'error', text: 'Network error while parsing CV' });
    } finally {
      setParsing(false);
    }
  };

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setStepError(null);
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const addTag = (
    value: string,
    setValue: (v: string) => void,
    list: string[],
    setList: (v: string[]) => void
  ) => {
    setStepError(null);
    const trimmed = value.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
    }
    setValue('');
  };

  const validateStep = (targetStep: ProfileStep): boolean => {
    setStepError(null);
    if (targetStep === 0) {
      if (!fullName.trim()) {
        setStepError('Full Name is required to continue.');
        return false;
      }
      if (!headline.trim()) {
        setStepError('Headline is required (e.g. "Full-Stack & AI Builder").');
        return false;
      }
      if (!degree.trim() || !university.trim() || !graduationYear.trim()) {
        setStepError('Please fill in Degree, University / College, and Graduation Year.');
        return false;
      }
    }
    if (targetStep === 1) {
      if (skills.length === 0) {
        setStepError('Please add at least 1 technical or product skill to continue.');
        return false;
      }
    }
    if (targetStep === 2) {
      if (preferredRoles.length === 0) {
        setStepError('Please select at least 1 preferred role.');
        return false;
      }
      if (preferredIndustries.length === 0) {
        setStepError('Please select at least 1 preferred industry.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    if (step < 2) {
      setStep((s) => (s + 1) as ProfileStep);
    }
  };

  const handleBack = () => {
    setStepError(null);
    if (step > 0) {
      setStep((s) => (s - 1) as ProfileStep);
    }
  };

  const handleStepClick = (target: ProfileStep) => {
    if (target < step) {
      setStepError(null);
      setStep(target);
      return;
    }
    // Validate sequential steps up to target
    for (let i = step; i < target; i++) {
      if (!validateStep(i as ProfileStep)) return;
    }
    setStep(target);
  };

  const handleSave = async (redirectToDiscover = false) => {
    if (!validateStep(0)) {
      setStep(0);
      return;
    }
    if (!validateStep(1)) {
      setStep(1);
      return;
    }
    if (!validateStep(2)) {
      setStep(2);
      return;
    }

    setSaving(true);
    setMessage(null);
    setStepError(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          headline,
          education: education || `${degree}, ${university} (${graduationYear})`,
          degree,
          university,
          graduation_year: graduationYear,
          years_experience: Number(yearsExperience) || 0,
          skills,
          previous_companies: previousCompanies,
          projects,
          achievements,
          interests,
          preferred_roles: preferredRoles,
          preferred_industries: preferredIndustries,
          preferred_stages: preferredStages,
          preferred_locations: preferredLocations,
          open_to_remote: openToRemote,
          personal_intro: personalIntro,
          raw_resume_text: rawResumeText,
          resume_filename: resumeFilename,
          onboarding_completed: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Failed to save profile' });
      } else {
        setParsedPreviewInfo(null);
        if (redirectToDiscover) {
          router.push('/discover');
          return;
        }
        setMessage({
          type: 'success',
          text: 'Profile saved! Founder match rankings are updated.',
        });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="h-8 w-48 rounded-lg bg-slate-200/70 animate-pulse" />
        <div className="h-14 rounded-xl bg-slate-200/60 animate-pulse" />
        <div className="h-72 rounded-xl bg-slate-200/50 animate-pulse" />
      </div>
    );
  }

  const steps: Array<{
    id: ProfileStep;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 0, label: '1. Essentials', icon: User },
    { id: 1, label: '2. Skills & Work', icon: Briefcase },
    { id: 2, label: '3. Preferences', icon: SlidersHorizontal },
  ];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSave(false);
      }}
      className="space-y-5 max-w-3xl pb-10"
    >
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Complete Your Profile
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Step {step + 1} of 3 • {skills.length} skills • {preferredRoles.length} target roles
          </p>
        </div>
        <span className="text-[11px] text-slate-400">Fields marked * are required</span>
      </div>

      {/* Sleek Single-Row CV Quick Import */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {resumeFilename ? `Resume: ${resumeFilename}` : 'Auto-fill from your Resume'}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              Upload a PDF or TXT CV to pre-fill skills, education & projects.
            </p>
          </div>
        </div>

        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors">
          <Upload className="h-3.5 w-3.5 text-indigo-600" />
          <span>{parsing ? 'Extracting...' : resumeFilename ? 'Replace CV' : 'Upload CV'}</span>
          <input
            type="file"
            accept=".pdf,.txt,.md"
            className="hidden"
            onChange={handleCvUpload}
            disabled={parsing}
          />
        </label>
      </div>

      {/* Feedback Banners */}
      {parsedPreviewInfo && (
        <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
          <Sparkles className="h-4 w-4 shrink-0 text-indigo-600" />
          <span>{parsedPreviewInfo}</span>
        </div>
      )}

      {message && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {/* 3-Step Wizard Progress Bar */}
      <div className="grid grid-cols-3 gap-2">
        {steps.map((s) => {
          const Icon = s.icon;
          const isCurrent = step === s.id;
          const isCompleted = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => handleStepClick(s.id)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all ${
                isCurrent
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 shadow-xs'
                  : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-50'
                    : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              {isCompleted ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              ) : (
                <Icon className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
        {stepError && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{stepError}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.16 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => {
                    setStepError(null);
                    setFullName(e.target.value);
                  }}
                  placeholder="e.g. Fardeen"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Headline <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="e.g. Full-Stack & AI Builder"
                  value={headline}
                  onChange={(e) => {
                    setStepError(null);
                    setHeadline(e.target.value);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Degree <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="e.g. B.Tech Computer Science / BCA"
                  value={degree}
                  onChange={(e) => {
                    setStepError(null);
                    setDegree(e.target.value);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  University / College <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="e.g. Manipal University Jaipur"
                  value={university}
                  onChange={(e) => {
                    setStepError(null);
                    setUniversity(e.target.value);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Graduation Year <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="e.g. 2026"
                  value={graduationYear}
                  onChange={(e) => {
                    setStepError(null);
                    setGraduationYear(e.target.value);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Years of Experience</label>
                <Input
                  type="number"
                  min={0}
                  max={40}
                  step={0.5}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(Number(e.target.value))}
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Education Summary</label>
                <Input
                  placeholder="e.g. BCA, Manipal University Jaipur (2023)"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Short Personal Intro</label>
                <Textarea
                  rows={3}
                  placeholder="2 sentences on what you build and why you want to work with early-stage founders."
                  value={personalIntro}
                  onChange={(e) => setPersonalIntro(e.target.value)}
                />
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.16 }}
              className="space-y-6"
            >
              {/* Skills + Quick Pick Chips */}
              <div className="space-y-2.5">
                <label className="text-xs font-medium text-slate-700">
                  Technical & Product Skills <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a skill (press Enter)"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag(skillInput, setSkillInput, skills, setSkills);
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => addTag(skillInput, setSkillInput, skills, setSkills)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[11px] text-slate-400 mr-1">Quick add:</span>
                  {QUICK_SKILLS.filter((qs) => !skills.includes(qs)).map((qs) => (
                    <button
                      key={qs}
                      type="button"
                      onClick={() => {
                        setStepError(null);
                        setSkills([...skills, qs]);
                      }}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      + {qs}
                    </button>
                  ))}
                </div>

                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skills.map((s) => (
                      <Badge key={s} variant="default" className="gap-1 pr-1.5">
                        {s}
                        <button
                          type="button"
                          onClick={() => setSkills(skills.filter((x) => x !== s))}
                          className="hover:text-indigo-900"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Previous Companies */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700">
                  Previous Companies / Internships
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Razorpay (Backend Intern)"
                    value={companyInput}
                    onChange={(e) => setCompanyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag(companyInput, setCompanyInput, previousCompanies, setPreviousCompanies);
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      addTag(companyInput, setCompanyInput, previousCompanies, setPreviousCompanies)
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {previousCompanies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {previousCompanies.map((c) => (
                      <Badge key={c} variant="secondary" className="gap-1 pr-1.5">
                        {c}
                        <button
                          type="button"
                          onClick={() =>
                            setPreviousCompanies(previousCompanies.filter((x) => x !== c))
                          }
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Projects */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700">Notable Projects</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Built Medibook MERN SaaS platform for clinic operations"
                    value={projectInput}
                    onChange={(e) => setProjectInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag(projectInput, setProjectInput, projects, setProjects);
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => addTag(projectInput, setProjectInput, projects, setProjects)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {projects.length > 0 && (
                  <ul className="space-y-1.5">
                    {projects.map((p) => (
                      <li
                        key={p}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                      >
                        <span>{p}</span>
                        <button
                          type="button"
                          onClick={() => setProjects(projects.filter((x) => x !== p))}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Achievements & Interests */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-700">Achievements</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. SIH Finalist"
                      value={achievementInput}
                      onChange={(e) => setAchievementInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTag(
                            achievementInput,
                            setAchievementInput,
                            achievements,
                            setAchievements
                          );
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        addTag(
                          achievementInput,
                          setAchievementInput,
                          achievements,
                          setAchievements
                        )
                      }
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {achievements.map((a) => (
                      <Badge key={a} variant="outline" className="gap-1 pr-1.5">
                        {a}
                        <button
                          type="button"
                          onClick={() => setAchievements(achievements.filter((x) => x !== a))}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-700">Interests</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. DevTools, Voice AI"
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTag(interestInput, setInterestInput, interests, setInterests);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        addTag(interestInput, setInterestInput, interests, setInterests)
                      }
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {interests.map((i) => (
                      <Badge key={i} variant="outline" className="gap-1 pr-1.5">
                        {i}
                        <button
                          type="button"
                          onClick={() => setInterests(interests.filter((x) => x !== i))}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.16 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700">
                  Preferred Roles <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {ROLE_SUGGESTIONS.map((role) => {
                    const active = preferredRoles.includes(role);
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => toggleItem(preferredRoles, setPreferredRoles, role)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700">
                  Preferred Industries <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {INDUSTRY_OPTIONS.map((ind) => {
                    const active = preferredIndustries.includes(ind);
                    return (
                      <button
                        key={ind}
                        type="button"
                        onClick={() => toggleItem(preferredIndustries, setPreferredIndustries, ind)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {ind}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700">Startup Stages</label>
                <div className="flex flex-wrap gap-2">
                  {STAGE_OPTIONS.map((st) => {
                    const active = preferredStages.includes(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => toggleItem(preferredStages, setPreferredStages, st)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700">Preferred Indian Cities</label>
                <div className="flex flex-wrap gap-2">
                  {CITY_OPTIONS.map((city) => {
                    const active = preferredLocations.includes(city);
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => toggleItem(preferredLocations, setPreferredLocations, city)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {city}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={openToRemote}
                  onChange={(e) => setOpenToRemote(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Open to remote opportunities across India</span>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Wizard Navigation & Save Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div>
            {step > 0 && (
              <Button type="button" variant="outline" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 justify-end">
            {step < 2 ? (
              <Button type="button" onClick={handleNext}>
                Next: {step === 0 ? 'Skills & Work' : 'Preferences'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button type="submit" variant="outline" disabled={saving}>
                  <CheckCircle2 className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
                <Button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                >
                  {saving ? 'Saving...' : 'Save & Discover Founders'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
