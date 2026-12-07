'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, ArrowLeft, Eye, EyeOff } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') === 'login' ? 'login' : 'signup';

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const m = searchParams.get('mode');
    if (m === 'login' || m === 'signup') {
      setMode(m);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        mode === 'signup'
          ? { full_name: fullName, email, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }

      if (mode === 'signup') {
        router.push('/profile');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center bg-[#09090b] text-zinc-50 px-4 py-12 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(245,158,11,0.08),transparent)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md space-y-6"
      >
        <div className="flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to FounderConnect
          </Link>
        </div>

        <div className="flex flex-col items-center text-center space-y-2.5">
          <Link href="/" className="flex items-center gap-2.5 group">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6 text-zinc-100 transition-transform duration-200 group-hover:scale-105"
            >
              <circle cx="6.5" cy="17.5" r="2.75" stroke="currentColor" strokeWidth="2" />
              <circle cx="17.5" cy="6.5" r="2.75" fill="currentColor" />
              <path
                d="M8.6 15.4L15.4 8.6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M7 7.5C10.5 7.5 16.5 13.5 16.5 17"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeOpacity="0.4"
              />
            </svg>
            <span className="text-xl font-semibold tracking-[-0.025em] text-zinc-50">
              FounderConnect
            </span>
          </Link>
          <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
            Discover relevant Indian startups, understand why founders match your background, and send grounded cold outreach.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.7)] space-y-5">
          <div className="space-y-1.5">
            <div className="flex rounded-xl bg-zinc-900 border border-zinc-800/80 p-1 mb-4">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  mode === 'signup'
                    ? 'bg-zinc-800 text-zinc-50 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  mode === 'login'
                    ? 'bg-zinc-800 text-zinc-50 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Sign In
              </button>
            </div>
            <h1 className="text-base font-semibold text-zinc-100">
              {mode === 'signup' ? 'Get started with your profile' : 'Welcome back'}
            </h1>
            <p className="text-xs text-zinc-400">
              {mode === 'signup'
                ? 'Create your candidate workspace to upload your CV and match with founders.'
                : 'Sign in to access your saved leads and outreach drafts.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Email Address</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex h-9 w-full rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-zinc-800 bg-zinc-950/80 pl-3 pr-9 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 text-sm font-medium text-zinc-950 hover:bg-white active:scale-[0.985] transition-all disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : mode === 'signup'
                  ? 'Create Account & Upload CV'
                  : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center gap-2 rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-2.5 text-[11px] text-zinc-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Test-send safety enabled: emails are never sent automatically to real founders.
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090b]" />}>
      <LoginForm />
    </Suspense>
  );
}
